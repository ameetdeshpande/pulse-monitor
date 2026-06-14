"use client";

import { type ReactNode } from "react";
import { GlassCard } from "./GlassCard";
import { clsx } from "clsx";

interface MetricCardProps {
  label: string;
  value: string | number;
  change: number;
  icon: ReactNode;
}

export function MetricCard({ label, value, change, icon }: MetricCardProps) {
  const isPositive = change >= 0;

  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] text-white/70">
          {icon}
        </div>
        <div
          className={clsx(
            "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
            isPositive
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-red-500/10 text-red-400"
          )}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            className={clsx(!isPositive && "rotate-180")}
          >
            <path
              d="M6 2.5L9.5 6.5H2.5L6 2.5Z"
              fill="currentColor"
            />
          </svg>
          {Math.abs(change).toFixed(1)}%
        </div>
      </div>

      <div className="mt-4">
        <p className="text-2xl font-bold tracking-tight text-white">{value}</p>
        <p className="mt-0.5 text-xs font-medium text-white/40">{label}</p>
      </div>
    </GlassCard>
  );
}
