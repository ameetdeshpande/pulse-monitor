"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/cards/GlassCard";
import { cn } from "@/lib/utils";

// --- Mock Data ---

interface AlertRule {
  id: string;
  name: string;
  condition: string;
  threshold: string;
  enabled: boolean;
  severity: "critical" | "warning" | "info";
}

interface AlertHistoryEntry {
  id: string;
  title: string;
  description: string;
  severity: "critical" | "warning" | "info";
  triggeredAt: string;
  resolvedAt: string;
  duration: string;
}

const alertRules: AlertRule[] = [
  { id: "rule-1", name: "High Response Time", condition: "P95 latency", threshold: "> 500ms", enabled: true, severity: "warning" },
  { id: "rule-2", name: "Error Rate Spike", condition: "Error rate", threshold: "> 1%", enabled: true, severity: "critical" },
  { id: "rule-3", name: "CPU Overload", condition: "CPU usage", threshold: "> 90%", enabled: true, severity: "critical" },
  { id: "rule-4", name: "Memory Pressure", condition: "Memory usage", threshold: "> 85%", enabled: false, severity: "warning" },
];

const alertHistory: AlertHistoryEntry[] = [
  {
    id: "alert-1",
    title: "High Response Time on DhanveePharma",
    description: "P95 latency exceeded 500ms threshold, peaking at 1.2s during traffic spike",
    severity: "warning",
    triggeredAt: "2026-06-12T14:23:00Z",
    resolvedAt: "2026-06-12T14:45:00Z",
    duration: "22 min",
  },
  {
    id: "alert-2",
    title: "Error Rate Spike on Petty",
    description: "Error rate hit 3.2% due to Redis connection pool exhaustion",
    severity: "critical",
    triggeredAt: "2026-06-10T09:12:00Z",
    resolvedAt: "2026-06-10T09:28:00Z",
    duration: "16 min",
  },
  {
    id: "alert-3",
    title: "CPU Overload Warning",
    description: "CPU usage reached 94% during batch processing job on otel-monitor-prod-01",
    severity: "critical",
    triggeredAt: "2026-06-08T02:45:00Z",
    resolvedAt: "2026-06-08T03:10:00Z",
    duration: "25 min",
  },
];

const SEVERITY_STYLES = {
  critical: { badge: "bg-red-500/15 text-red-300 border-red-500/20", icon: "text-red-400" },
  warning: { badge: "bg-amber-500/15 text-amber-300 border-amber-500/20", icon: "text-amber-400" },
  info: { badge: "bg-blue-500/15 text-blue-300 border-blue-500/20", icon: "text-blue-400" },
};

// --- Animation Variants ---

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 },
  },
};

export default function AlertsPage() {
  const [rules, setRules] = useState(alertRules);

  const toggleRule = (id: string) => {
    setRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, enabled: !rule.enabled } : rule))
    );
  };

  return (
    <motion.div
      className="flex flex-col gap-8 p-6 lg:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight text-white">Alerts</h1>
        <p className="mt-1 text-sm text-white/50">Alert rules, active incidents, and history</p>
      </motion.div>

      {/* Active Alerts Section */}
      <motion.div variants={itemVariants}>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/40">Active Alerts</h2>
        <GlassCard className="p-8" glow="rgba(0, 212, 170, 0.08)" hover={false}>
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" className="text-emerald-400">
                <circle cx="14" cy="14" r="10" stroke="currentColor" strokeWidth="2" />
                <path d="M9.5 14.5L12.5 17.5L18.5 11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white">No Active Alerts</h3>
            <p className="text-sm text-white/50">All systems are healthy and operating within normal parameters</p>
          </div>
        </GlassCard>
      </motion.div>

      {/* Alert Rules Section */}
      <motion.div variants={itemVariants}>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/40">Alert Rules</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {rules.map((rule) => (
            <GlassCard key={rule.id} className="p-5" hover={false}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                      SEVERITY_STYLES[rule.severity].badge
                    )}>
                      {rule.severity}
                    </span>
                    <h3 className="text-sm font-semibold text-white">{rule.name}</h3>
                  </div>
                  <p className="mt-2 text-xs text-white/50">
                    {rule.condition} <span className="font-mono text-white/70">{rule.threshold}</span>
                  </p>
                </div>

                {/* Toggle Switch */}
                <button
                  onClick={() => toggleRule(rule.id)}
                  className={cn(
                    "relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200",
                    rule.enabled ? "bg-emerald-500/30" : "bg-white/[0.08]"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-0.5 h-5 w-5 rounded-full transition-all duration-200",
                      rule.enabled
                        ? "left-[22px] bg-emerald-400 shadow-[0_0_8px_rgba(0,212,170,0.4)]"
                        : "left-0.5 bg-white/40"
                    )}
                  />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      </motion.div>

      {/* Alert History Section */}
      <motion.div variants={itemVariants}>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/40">Alert History</h2>
        <div className="flex flex-col gap-3">
          {alertHistory.map((alert) => (
            <GlassCard key={alert.id} className="p-5" hover={false}>
              <div className="flex items-start gap-4">
                {/* Severity indicator */}
                <div className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  alert.severity === "critical" ? "bg-red-500/10" : "bg-amber-500/10"
                )}>
                  {alert.severity === "critical" ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-red-400">
                      <path d="M8 2l6 10H2L8 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                      <path d="M8 7v2M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-amber-400">
                      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M8 5v3M8 10v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-white">{alert.title}</h3>
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-emerald-400">
                      Resolved
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-white/50">{alert.description}</p>
                  <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-white/35">
                    <span>
                      Triggered: {new Date(alert.triggeredAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </span>
                    <span>
                      Duration: <span className="text-white/50">{alert.duration}</span>
                    </span>
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
