"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/cards/GlassCard";
import { ServiceCard } from "@/components/cards/ServiceCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { StatusOrb } from "@/components/status/StatusOrb";
import { SparkLine } from "@/components/charts/SparkLine";
import { RequestStream } from "@/components/stream/RequestStream";
import { WorldMap } from "@/components/maps/WorldMap";
import { useGeoData } from "@/hooks/useGeoData";
import { SERVICES } from "@/lib/constants";

// --- Mock Data ---

const mockSparkData = [12, 18, 14, 22, 19, 25, 23, 28, 26, 30, 27, 32, 29, 35, 33, 38, 36, 40, 37, 42];
const mockRequestRateData = [420, 480, 510, 495, 530, 560, 545, 580, 600, 590, 620, 640, 615, 650, 670, 680, 695, 710, 720, 735, 740, 760, 750, 780];

const serviceStatuses: Record<string, { status: "healthy" | "degraded" | "down"; latency: number; rate: string; spark: number[] }> = {
  "app-one": { status: "healthy", latency: 42, rate: "1.2k/min", spark: [10, 14, 12, 18, 15, 20, 17, 22, 19, 24] },
  "app-two": { status: "healthy", latency: 38, rate: "890/min", spark: [8, 12, 10, 15, 13, 16, 14, 18, 16, 20] },
  "app-three": { status: "healthy", latency: 55, rate: "2.1k/min", spark: [20, 25, 22, 28, 26, 30, 28, 32, 30, 35] },
};


const mockRequests: { id: string; method: string; path: string; service: string; status: number; latency: number; timestamp: string }[] = [];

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

export default function OverviewDashboard() {
  const { data: geoLocations } = useGeoData();

  return (
    <motion.div
      className="flex flex-col gap-8 p-6 lg:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Hero Status Panel */}
      <motion.div variants={itemVariants}>
        <GlassCard className="px-8 py-10" glow="rgba(0, 212, 170, 0.15)" hover={false}>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
            <StatusOrb status="healthy" size="lg" />
            <div className="text-center sm:text-left">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                All Systems Operational
              </h1>
              <p className="mt-1 text-sm text-white/50">
                Uptime: <span className="font-semibold text-emerald-400">99.98%</span> over the last 30 days
              </p>
            </div>
            <div className="sm:ml-auto">
              <div className="rounded-xl bg-white/[0.04] px-4 py-2 text-center">
                <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">Last checked</p>
                <p className="text-sm font-semibold text-white/70">2s ago</p>
              </div>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Request Origins Map */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6" hover={false}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Request Origins</h2>
            <span className="text-xs text-white/30">Last 24 hours</span>
          </div>
          <WorldMap locations={geoLocations ?? []} />
        </GlassCard>
      </motion.div>

      {/* Metric Cards Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Requests"
          value="124.5k/hr"
          change={12.3}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 17V7l4-4 4 4 3-3 3 3v10H3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          }
        />
        <MetricCard
          label="Avg Latency"
          value="45ms"
          change={-8.2}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6v4l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
        <MetricCard
          label="Error Rate"
          value="0.02%"
          change={-45.0}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 3l7 12H3L10 3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M10 9v2M10 13v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
        <MetricCard
          label="Active Services"
          value="3/3"
          change={0.0}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
              <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          }
        />
      </motion.div>

      {/* Service Cards Grid */}
      <motion.div variants={itemVariants}>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">Services</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((svc) => {
            const data = serviceStatuses[svc.slug];
            return (
              <ServiceCard
                key={svc.slug}
                service={{ id: svc.slug, name: svc.name, domain: svc.domain ?? undefined }}
                status={data.status}
                latency={data.latency}
                requestRate={data.rate}
                sparkData={data.spark}
              />
            );
          })}
        </div>
      </motion.div>

      {/* Request Rate Chart Area */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6" hover={false}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Request Rate</h2>
            <span className="text-xs text-white/30">Last 24 hours</span>
          </div>
          <div className="flex items-center justify-center py-4">
            <SparkLine data={mockRequestRateData} color="#4facfe" width={600} height={80} />
          </div>
          {/* Full chart component will replace this placeholder */}
        </GlassCard>
      </motion.div>

      {/* Live Request Stream */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6" hover={false}>
          <div className="mb-4 flex items-center gap-3">
            <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Live Request Stream</h2>
          </div>
          <RequestStream requests={mockRequests} />
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
