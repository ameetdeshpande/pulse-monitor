"use client";

import { GlassCard } from "./GlassCard";
import { StatusOrb } from "../status/StatusOrb";
import { SparkLine } from "../charts/SparkLine";

type Status = "healthy" | "degraded" | "down";

interface Service {
  id: string;
  name: string;
  domain?: string;
  icon?: string;
}

interface ServiceCardProps {
  service: Service;
  status: Status;
  latency: number;
  requestRate: string;
  sparkData?: number[];
}

const STATUS_COLORS: Record<Status, string> = {
  healthy: "#00d4aa",
  degraded: "#ffd93d",
  down: "#ff6b6b",
};

export function ServiceCard({
  service,
  status,
  latency,
  requestRate,
  sparkData,
}: ServiceCardProps) {
  return (
    <GlassCard glow={STATUS_COLORS[status]} className="p-5">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <StatusOrb status={status} size="md" />
          <div>
            <h3 className="text-sm font-semibold text-white">{service.name}</h3>
            {service.domain && (
              <a
                href={`https://${service.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-white/50 transition-colors hover:text-white/80"
              >
                {service.domain}
              </a>
            )}
          </div>
        </div>

        {/* Mini sparkline */}
        {sparkData && sparkData.length > 0 && (
          <SparkLine
            data={sparkData}
            color={STATUS_COLORS[status]}
            width={80}
            height={28}
          />
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-white/[0.04] px-3 py-2">
          <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
            Latency
          </p>
          <p className="text-sm font-semibold text-white">
            {latency}
            <span className="text-white/50">ms</span>
          </p>
        </div>
        <div className="rounded-lg bg-white/[0.04] px-3 py-2">
          <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
            Requests
          </p>
          <p className="text-sm font-semibold text-white">{requestRate}</p>
        </div>
      </div>
    </GlassCard>
  );
}
