# Pulse Monitor

Premium real-time monitoring stack with an Awwwards-level Next.js dashboard. One-shot setup for **infrastructure monitoring** (OTel + Prometheus) and **user analytics** (PostHog) on any VM.

![Stack](https://img.shields.io/badge/OTel-Prometheus-Loki-Tempo-PostHog-blue)

## Architecture

```
┌──────────────────────────── Your VM ────────────────────────────┐
│                                                                  │
│  [App 1]  [App 2]  [App 3]                                      │
│     │ OTel SDK  │       │ (nginx logs)                           │
│     └────┬──────┘       │                                        │
│          ▼              ▼                                        │
│  ┌───────────────────────────────────┐                           │
│  │   OTel Collector (systemd)        │  ← host metrics, nginx,  │
│  │   + hostmetrics + filelog         │    mongodb, app traces    │
│  └──────┬──────────┬──────────┬──────┘                           │
│         ▼          ▼          ▼                                  │
│  ┌─────────────────────────────────────┐  (Docker)               │
│  │  Prometheus   │   Loki   │  Tempo   │                         │
│  └─────────────────────────────────────┘                         │
│         ▲          ▲          ▲                                  │
│         └──────────┴──────────┘                                  │
│                    │                                              │
│  ┌─────────────────┴─────────────────┐                           │
│  │  Next.js Dashboard (:3001)        │ ← glassmorphic UI        │
│  │  + PostHog analytics integration  │                           │
│  └───────────────────────────────────┘                           │
└──────────────────────────────────────────────────────────────────┘
```

## What You Get

- **Real-time dashboard** — dark glassmorphic UI with animated status orbs, fluid gauges, live request streams
- **World map** — see where your traffic comes from, resolved from nginx logs via GeoIP
- **Infrastructure monitoring** — CPU, memory, disk, network via OTel hostmetrics
- **Application tracing** — distributed traces with OpenTelemetry auto-instrumentation
- **Log aggregation** — nginx + app logs streamed to Loki
- **User analytics** — PostHog integration for pageviews, sessions, funnels, retention
- **Service health** — per-service latency, error rates, uptime tracking

## Quick Start

### Prerequisites

- Debian/Ubuntu VM with 4GB+ RAM (8GB recommended)
- Nginx as reverse proxy
- Python 3.10+ apps (FastAPI/Django/Flask) or Node.js apps
- Docker & Docker Compose

### 1. Clone & Configure

```bash
git clone https://github.com/ameetdeshpande/pulse-monitor.git
cd pulse-monitor
cp .env.example .env
# Edit .env with your values
```

### 2. Deploy Observability Stack

```bash
cd infrastructure
docker compose up -d
```

This starts Prometheus (metrics), Loki (logs), and Tempo (traces).

### 3. Install OTel Collector

```bash
OTEL_VERSION="0.104.0"
wget https://github.com/open-telemetry/opentelemetry-collector-releases/releases/download/v${OTEL_VERSION}/otelcol-contrib_${OTEL_VERSION}_linux_amd64.deb
sudo dpkg -i otelcol-contrib_${OTEL_VERSION}_linux_amd64.deb
sudo cp otel-collector/config.yaml /etc/otelcol-contrib/config.yaml
sudo systemctl enable --now otelcol-contrib
```

### 4. Instrument Your Apps (Python)

```bash
pip install opentelemetry-distro opentelemetry-exporter-otlp
opentelemetry-bootstrap -a install

# Run with instrumentation:
OTEL_SERVICE_NAME=app-one \
OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4317 \
opentelemetry-instrument uvicorn server:app --host 127.0.0.1 --port 8000
```

### 5. Deploy Dashboard

```bash
cd dashboard
npm install
npm run build
npm start  # or use the systemd unit
```

### 6. Add PostHog (Optional)

Add the PostHog snippet to your site's HTML:

```html
<script>
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,...)}(document,window.posthog||[]);
  posthog.init('YOUR_PROJECT_KEY',{api_host:'https://us.i.posthog.com'})
</script>
```

Then set `POSTHOG_API_KEY` and `POSTHOG_PROJECT_ID` in `.env` to see analytics in the dashboard.

## Customization

### Adding Your Services

Edit `dashboard/src/lib/constants.ts`:

```typescript
export const SERVICES = [
  { slug: "my-api", name: "My API", domain: "api.example.com", color: "#6366f1", port: 8000 },
  { slug: "my-site", name: "My Site", domain: "example.com", color: "#22d3ee", port: null },
];
```

### Geo IP Resolution

The `scripts/geo-resolve.py` script parses nginx logs and resolves IPs to locations using the free ip-api.com service. Set it up as a cron:

```bash
*/5 * * * * /usr/bin/python3 /opt/monitoring/geo-resolve.py
```

Configure which log files to parse in the `LOG_FILES` dict at the top of the script.

## Stack Components

| Component | Version | Purpose | Port |
|-----------|---------|---------|------|
| OTel Collector | 0.104.0 | Telemetry pipeline | 4317, 4318 |
| Prometheus | 2.53.0 | Metrics storage | 9090 |
| Loki | 3.1.0 | Log aggregation | 3100 |
| Tempo | 2.5.0 | Distributed tracing | 3200 |
| Next.js Dashboard | 16 | Monitoring UI | 3001 |
| PostHog | Cloud | User analytics | — |

## Resource Usage

Runs comfortably on a 2-core, 8GB RAM VM alongside your applications:

| Component | RAM | CPU |
|-----------|-----|-----|
| OTel Collector | ~200MB | 0.1 cores |
| Prometheus | ~500MB | 0.15 cores |
| Loki | ~384MB | 0.1 cores |
| Tempo | ~300MB | 0.1 cores |
| Dashboard | ~60MB | 0.05 cores |
| **Total** | **~1.5GB** | **~0.5 cores** |

## License

MIT
