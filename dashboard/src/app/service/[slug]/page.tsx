"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/cards/GlassCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { StatusOrb } from "@/components/status/StatusOrb";
import { SparkLine } from "@/components/charts/SparkLine";
import { SERVICES } from "@/lib/constants";

// --- Mock Data ---

const serviceMetrics: Record<string, { requests: string; errorRate: string; p95: string; apdex: string; changes: [number, number, number, number] }> = {
  "app-one": { requests: "1,247/min", errorRate: "0.03%", p95: "89ms", apdex: "0.97", changes: [5.2, -12.0, -3.4, 1.2] },
  "app-two": { requests: "892/min", errorRate: "0.08%", p95: "124ms", apdex: "0.94", changes: [8.1, 15.0, 6.7, -0.5] },
  "app-three": { requests: "2,134/min", errorRate: "0.01%", p95: "67ms", apdex: "0.98", changes: [12.4, -25.0, -8.2, 2.1] },
};

const mockLatencyData = [45, 42, 48, 52, 47, 44, 50, 55, 48, 43, 46, 51, 49, 53, 47, 44, 42, 48, 52, 50, 46, 43, 47, 51];

const endpointData: Record<string, Array<{ path: string; method: string; requests: number; avgLatency: number; maxLatency: number }>> = {
  "app-one": [
    { path: "/api/orders", method: "GET", requests: 12450, avgLatency: 34, maxLatency: 210 },
    { path: "/api/products", method: "GET", requests: 8920, avgLatency: 28, maxLatency: 180 },
    { path: "/api/orders", method: "POST", requests: 3240, avgLatency: 89, maxLatency: 450 },
    { path: "/api/products/search", method: "GET", requests: 2810, avgLatency: 112, maxLatency: 520 },
    { path: "/api/inventory", method: "GET", requests: 1560, avgLatency: 45, maxLatency: 230 },
  ],
  "app-two": [
    { path: "/api/expenses", method: "GET", requests: 9870, avgLatency: 42, maxLatency: 280 },
    { path: "/api/auth/login", method: "POST", requests: 4520, avgLatency: 78, maxLatency: 350 },
    { path: "/api/expenses", method: "POST", requests: 3180, avgLatency: 95, maxLatency: 420 },
    { path: "/api/reports", method: "GET", requests: 2340, avgLatency: 134, maxLatency: 680 },
    { path: "/api/users/me", method: "GET", requests: 1890, avgLatency: 18, maxLatency: 90 },
  ],
  "app-three": [
    { path: "/api/stories", method: "GET", requests: 18200, avgLatency: 22, maxLatency: 150 },
    { path: "/api/sprints/current", method: "GET", requests: 12400, avgLatency: 31, maxLatency: 180 },
    { path: "/api/stories", method: "POST", requests: 5600, avgLatency: 67, maxLatency: 320 },
    { path: "/api/estimates", method: "PUT", requests: 3400, avgLatency: 45, maxLatency: 210 },
    { path: "/api/velocity", method: "GET", requests: 2100, avgLatency: 89, maxLatency: 450 },
  ],
};

// 30 days uptime data: 1 = healthy, 0.5 = degraded, 0 = down
const uptimeData = Array.from({ length: 30 }, (_, i) => {
  if (i === 12) return 0.5; // one degraded day
  if (i === 18) return 0.5;
  return 1;
});

// --- Animation Variants ---

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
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

const METHOD_COLORS: Record<string, string> = {
  GET: "text-emerald-300",
  POST: "text-blue-300",
  PUT: "text-amber-300",
  DELETE: "text-red-300",
};

export default function ServiceDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const service = SERVICES.find((s) => s.slug === slug);
  const metrics = serviceMetrics[slug] || serviceMetrics["app-one"];
  const endpoints = endpointData[slug] || endpointData["app-one"];
  const maxRequests = Math.max(...endpoints.map((e) => e.requests));

  if (!service) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <GlassCard className="p-8">
          <p className="text-sm text-white/50">Service not found</p>
          <Link href="/" className="mt-4 inline-block text-sm text-blue-400 hover:text-blue-300">
            Back to Dashboard
          </Link>
        </GlassCard>
      </div>
    );
  }

  return (
    <motion.div
      className="flex flex-col gap-8 p-6 lg:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center gap-4">
        <Link
          href="/"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] text-white/50 transition-colors hover:bg-white/[0.1] hover:text-white"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <div className="flex items-center gap-3">
          <StatusOrb status="healthy" size="md" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">{service.name}</h1>
            {service.domain && (
              <a
                href={`https://${service.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-white/40 transition-colors hover:text-white/60"
              >
                {service.domain}
              </a>
            )}
          </div>
        </div>
        <div className="ml-auto rounded-lg bg-white/[0.04] px-3 py-1.5">
          <span className="text-[10px] font-medium uppercase tracking-wider text-white/35">Port</span>
          <p className="font-mono text-sm text-white/70">{service.port ?? "N/A"}</p>
        </div>
      </motion.div>

      {/* Metrics Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Requests/min"
          value={metrics.requests}
          change={metrics.changes[0]}
          icon={
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 14l4-4 3 3 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
        />
        <MetricCard
          label="Error Rate"
          value={metrics.errorRate}
          change={metrics.changes[1]}
          icon={
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M6 6l6 6M12 6l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
        <MetricCard
          label="P95 Latency"
          value={metrics.p95}
          change={metrics.changes[2]}
          icon={
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="6.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M9 5.5v3.5l2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
        <MetricCard
          label="Apdex Score"
          value={metrics.apdex}
          change={metrics.changes[3]}
          icon={
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 2l2.2 4.4 4.8.7-3.5 3.4.8 4.8L9 13l-4.3 2.3.8-4.8L2 7.1l4.8-.7L9 2z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          }
        />
      </motion.div>

      {/* Latency Chart Area */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6" hover={false}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Latency Over Time</h2>
            <span className="text-xs text-white/30">Last 24 hours</span>
          </div>
          <div className="flex items-center justify-center py-4">
            <SparkLine data={mockLatencyData} color={service.color} width={600} height={80} />
          </div>
        </GlassCard>
      </motion.div>

      {/* Endpoint Table */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6" hover={false}>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">Top Endpoints</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left">
                  <th className="pb-3 pr-4 text-[10px] font-medium uppercase tracking-wider text-white/35">Method</th>
                  <th className="pb-3 pr-4 text-[10px] font-medium uppercase tracking-wider text-white/35">Endpoint</th>
                  <th className="pb-3 pr-4 text-[10px] font-medium uppercase tracking-wider text-white/35">Requests</th>
                  <th className="pb-3 pr-4 text-[10px] font-medium uppercase tracking-wider text-white/35">Avg Latency</th>
                  <th className="pb-3 text-[10px] font-medium uppercase tracking-wider text-white/35">Distribution</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((ep, idx) => (
                  <tr key={idx} className="border-b border-white/[0.03] last:border-0">
                    <td className="py-3 pr-4">
                      <span className={`font-mono text-xs font-bold ${METHOD_COLORS[ep.method] || "text-white/60"}`}>
                        {ep.method}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-white/70">{ep.path}</td>
                    <td className="py-3 pr-4 text-xs text-white/60">{ep.requests.toLocaleString()}</td>
                    <td className="py-3 pr-4 text-xs text-white/60">{ep.avgLatency}ms</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-32 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${(ep.requests / maxRequests) * 100}%`,
                              background: `linear-gradient(90deg, ${service.color}88, ${service.color})`,
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-white/30">
                          {((ep.requests / maxRequests) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </motion.div>

      {/* Uptime Timeline */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6" hover={false}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Uptime — Last 30 Days</h2>
            <span className="text-xs text-emerald-400 font-medium">99.93%</span>
          </div>
          <div className="flex gap-[3px]">
            {uptimeData.map((status, idx) => (
              <div
                key={idx}
                className="h-8 flex-1 rounded-sm transition-colors"
                style={{
                  backgroundColor:
                    status === 1
                      ? "rgba(0, 212, 170, 0.6)"
                      : status === 0.5
                      ? "rgba(255, 217, 61, 0.6)"
                      : "rgba(255, 107, 107, 0.6)",
                }}
                title={`Day ${30 - idx}: ${status === 1 ? "Healthy" : status === 0.5 ? "Degraded" : "Down"}`}
              />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-white/30">
            <span>30 days ago</span>
            <span>Today</span>
          </div>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
