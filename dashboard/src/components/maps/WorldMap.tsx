"use client";

import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { FeatureCollection, MultiPolygon, Polygon } from "geojson";

interface GeoLocation {
  lat: number;
  lng: number;
  city: string;
  country: string;
  count: number;
  service: string;
}

interface WorldMapProps {
  locations: GeoLocation[];
}

const SERVICE_COLORS: Record<string, string> = {
  "app-one": "#6366f1",
  "app-two": "#f472b6",
  "app-three": "#22d3ee",
};

export function WorldMap({ locations }: WorldMapProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    location: GeoLocation;
  } | null>(null);
  const [worldData, setWorldData] = useState<FeatureCollection<
    MultiPolygon | Polygon
  > | null>(null);

  useEffect(() => {
    fetch(
      "https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json"
    )
      .then((res) => res.json())
      .then((topology: Topology) => {
        const land = feature(
          topology,
          topology.objects.land as GeometryCollection
        ) as unknown as FeatureCollection<MultiPolygon | Polygon>;
        setWorldData(land);
      })
      .catch(() => {
        // Fallback: try local import
        import("world-atlas/land-110m.json").then((mod) => {
          const topology = mod.default as unknown as Topology;
          const land = feature(
            topology,
            topology.objects.land as GeometryCollection
          ) as unknown as FeatureCollection<MultiPolygon | Polygon>;
          setWorldData(land);
        });
      });
  }, []);

  const projection = useMemo(
    () =>
      geoNaturalEarth1()
        .scale(148)
        .translate([400, 220])
        .precision(0.1),
    []
  );

  const pathGenerator = useMemo(() => geoPath(projection), [projection]);

  const landPaths = useMemo(() => {
    if (!worldData) return [];
    return worldData.features.map((f) => pathGenerator(f)).filter(Boolean) as string[];
  }, [worldData, pathGenerator]);

  const maxCount = useMemo(
    () => Math.max(...locations.map((l) => l.count), 1),
    [locations]
  );

  const projectedLocations = useMemo(
    () =>
      locations.map((loc) => {
        const [x, y] = projection([loc.lng, loc.lat]) ?? [0, 0];
        return { ...loc, x, y };
      }),
    [locations, projection]
  );

  return (
    <div className="relative w-full">
      <svg
        viewBox="0 0 800 440"
        className="w-full h-auto"
        style={{ maxHeight: "440px" }}
      >
        <defs>
          {Object.entries(SERVICE_COLORS).map(([service, color]) => (
            <filter
              key={service}
              id={`glow-${service}`}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feFlood floodColor={color} floodOpacity="0.7" result="color" />
              <feComposite in="color" in2="blur" operator="in" result="glow" />
              <feMerge>
                <feMergeNode in="glow" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          ))}
          <radialGradient id="mapVignette" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="100%" stopColor="hsl(222 47% 6%)" stopOpacity="0.6" />
          </radialGradient>
        </defs>

        {/* Background */}
        <rect width="800" height="440" fill="transparent" />

        {/* Land masses */}
        {landPaths.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="hsl(222 30% 15%)"
            stroke="hsl(222 30% 22%)"
            strokeWidth="0.5"
          />
        ))}

        {/* Vignette overlay */}
        <rect width="800" height="440" fill="url(#mapVignette)" />

        {/* Location dots */}
        {projectedLocations.map((loc, i) => {
          const baseRadius = 5 + (loc.count / maxCount) * 14;
          const color = SERVICE_COLORS[loc.service] ?? "#667eea";

          return (
            <g key={`${loc.city}-${loc.service}-${i}`}>
              {/* Outer pulse ring */}
              <motion.circle
                cx={loc.x}
                cy={loc.y}
                fill="none"
                stroke={color}
                strokeWidth="1.5"
                initial={{ r: baseRadius, opacity: 0.5 }}
                animate={{
                  r: [baseRadius, baseRadius + 10, baseRadius],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: i * 0.15,
                  ease: "easeOut",
                }}
              />

              {/* Main dot */}
              <motion.circle
                cx={loc.x}
                cy={loc.y}
                r={baseRadius}
                fill={color}
                opacity={0.85}
                filter={`url(#glow-${loc.service})`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.85 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 20,
                  delay: 0.3 + i * 0.06,
                }}
                onMouseEnter={(e) => {
                  const svg = (e.target as SVGElement).closest("svg");
                  if (!svg) return;
                  const rect = svg.getBoundingClientRect();
                  const scaleX = rect.width / 800;
                  const scaleY = rect.height / 440;
                  setTooltip({
                    x: loc.x * scaleX,
                    y: loc.y * scaleY,
                    location: loc,
                  });
                }}
                onMouseLeave={() => setTooltip(null)}
                className="cursor-pointer"
                style={{ transformOrigin: `${loc.x}px ${loc.y}px` }}
              />

              {/* Inner white core */}
              <motion.circle
                cx={loc.x}
                cy={loc.y}
                r={Math.max(2, baseRadius * 0.35)}
                fill="white"
                opacity={0.95}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 20,
                  delay: 0.4 + i * 0.06,
                }}
                style={{
                  transformOrigin: `${loc.x}px ${loc.y}px`,
                  pointerEvents: "none",
                }}
              />
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none absolute z-50 rounded-lg border border-white/10 bg-[#0a0e1a]/95 px-3 py-2 shadow-xl backdrop-blur-md"
          style={{
            left: tooltip.x,
            top: tooltip.y - 60,
            transform: "translateX(-50%)",
          }}
        >
          <p className="text-xs font-semibold text-white">
            {tooltip.location.city}, {tooltip.location.country}
          </p>
          <p className="mt-0.5 text-[10px] text-white/50">
            <span
              className="mr-1 inline-block h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor:
                  SERVICE_COLORS[tooltip.location.service] ?? "#667eea",
              }}
            />
            {tooltip.location.service} &mdash;{" "}
            <span className="font-medium text-white/80">
              {tooltip.location.count.toLocaleString()}
            </span>{" "}
            requests
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-5">
        {Object.entries(SERVICE_COLORS).map(([service, color]) => (
          <div key={service} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs text-white/50">{service}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
