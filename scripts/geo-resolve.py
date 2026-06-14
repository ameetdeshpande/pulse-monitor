#!/usr/bin/env python3
"""
Resolve IPs from nginx logs to geo locations.
Uses ip-api.com batch API (free, 15 batch requests/min, 100 IPs per batch).
Aggregates by city — so many Indian residential IPs all roll up to "Bengaluru".
Outputs JSON to /opt/monitoring/geo-data.json
"""

import json
import subprocess
import urllib.request
import time
from collections import defaultdict
from pathlib import Path

CACHE_FILE = Path("/opt/monitoring/geo-cache.json")
OUTPUT_FILE = Path("/opt/monitoring/geo-data.json")

# Configure your nginx access logs per service.
# Key = log file path, Value = service slug (must match dashboard constants)
LOG_FILES = {
    "/var/log/nginx/app-one_access.log": "app-one",
    "/var/log/nginx/app-two_access.log": "app-two",
    "/var/log/nginx/app-three_access.log": "app-three",
}

# Shared/default access.log (traffic here is attributed to the first service)
SHARED_LOG = "/var/log/nginx/access.log"

PRIVATE_IP_PREFIXES = ("127.", "10.", "172.16.", "172.17.", "172.18.", "172.19.",
                       "172.20.", "172.21.", "172.22.", "172.23.", "172.24.",
                       "172.25.", "172.26.", "172.27.", "172.28.", "172.29.",
                       "172.30.", "172.31.", "192.168.", "100.", "::1", "fd")


def get_all_ips(logfile: str, service: str) -> list[tuple[str, int, str]]:
    """Get ALL public IPs with their counts from a log file."""
    try:
        result = subprocess.run(
            ["sudo", "awk", "{print $1}", logfile],
            capture_output=True, text=True, timeout=30
        )
        ip_counts: dict[str, int] = defaultdict(int)
        for line in result.stdout.strip().split("\n"):
            ip = line.strip()
            if ip and not any(ip.startswith(p) for p in PRIVATE_IP_PREFIXES):
                ip_counts[ip] += 1
        # Return all IPs that have at least 2 requests (filter single-hit noise)
        return [(ip, count, service) for ip, count in ip_counts.items() if count >= 2]
    except Exception:
        return []


def load_cache() -> dict:
    if CACHE_FILE.exists():
        try:
            return json.loads(CACHE_FILE.read_text())
        except (json.JSONDecodeError, IOError):
            pass
    return {}


def save_cache(cache: dict):
    CACHE_FILE.write_text(json.dumps(cache, indent=2))


def batch_resolve(ips: list[str], cache: dict) -> dict:
    """Resolve IPs in batches of 100. Rate-limited to avoid ip-api.com throttling."""
    resolved = {}
    batches = [ips[i:i+100] for i in range(0, len(ips), 100)]
    # Limit to 5 batches (500 IPs) per run to stay within rate limits
    for batch in batches[:5]:
        try:
            data = json.dumps(batch).encode()
            req = urllib.request.Request(
                "http://ip-api.com/batch?fields=status,lat,lon,city,country,query",
                data=data,
                headers={"Content-Type": "application/json"},
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                results = json.loads(resp.read())
                for entry in results:
                    if entry.get("status") == "success":
                        resolved[entry["query"]] = {
                            "lat": entry["lat"],
                            "lng": entry["lon"],
                            "city": entry.get("city", "Unknown"),
                            "country": entry.get("country", "Unknown"),
                        }
            if len(batches) > 1:
                time.sleep(1)  # be polite to the free API
        except Exception as e:
            print(f"Batch resolve error: {e}")
    return resolved


def main():
    all_ips: list[tuple[str, int, str]] = []

    # Per-site logs
    for logfile, service in LOG_FILES.items():
        all_ips.extend(get_all_ips(logfile, service))

    # Shared access.log — assign to app-one and app-three
    shared_ips = get_all_ips(SHARED_LOG, "app-one")
    for ip, count, _ in shared_ips:
        # Distribute between the two public sites
        all_ips.append((ip, count * 2 // 3, "app-one"))
        all_ips.append((ip, count // 3, "app-three"))

    cache = load_cache()

    # Find IPs not yet in cache
    unique_ips = {ip for ip, _, _ in all_ips}
    needs_resolve = [ip for ip in unique_ips if ip not in cache]
    print(f"Total unique IPs: {len(unique_ips)}, need resolving: {len(needs_resolve)}")

    if needs_resolve:
        new_results = batch_resolve(needs_resolve, cache)
        cache.update(new_results)
        save_cache(cache)
        print(f"Resolved {len(new_results)} new IPs")

    # Aggregate by city + service
    city_agg: dict[str, dict] = {}
    for ip, count, service in all_ips:
        geo = cache.get(ip)
        if not geo or count < 1:
            continue
        key = f"{geo['city']}|{geo['country']}|{service}"
        if key not in city_agg:
            city_agg[key] = {
                "lat": geo["lat"],
                "lng": geo["lng"],
                "city": geo["city"],
                "country": geo["country"],
                "count": 0,
                "service": service,
            }
        city_agg[key]["count"] += count

    output = sorted(city_agg.values(), key=lambda x: x["count"], reverse=True)
    OUTPUT_FILE.write_text(json.dumps(output, indent=2))
    print(f"Wrote {len(output)} locations to {OUTPUT_FILE}")

    # Show top locations for debugging
    for loc in output[:10]:
        print(f"  {loc['city']}, {loc['country']}: {loc['count']} ({loc['service']})")


if __name__ == "__main__":
    main()
