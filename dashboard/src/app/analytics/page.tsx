"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/cards/GlassCard";
import { MetricCard } from "@/components/cards/MetricCard";
import { useQuery } from "@tanstack/react-query";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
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

interface AnalyticsData {
  uniqueVisitors: { total: number; change: number; daily: number[] };
  pageviews: { total: number; change: number; daily: number[] };
  sessions: { total: number; avgDuration: string; bounceRate: number };
  topPages: { path: string; views: number; site: string }[];
  topReferrers: { source: string; visitors: number }[];
  liveVisitors: number;
}

export default function AnalyticsPage() {
  const { data, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await fetch("/api/analytics");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    refetchInterval: 30_000,
  });

  return (
    <motion.div
      className="flex flex-col gap-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Growth Analytics</h1>
          <p className="mt-1 text-sm text-white/50">
            Powered by PostHog — tracking DhanveePharma &amp; StorypointEch
          </p>
        </div>
        <a
          href="https://us.posthog.com"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white/70 transition hover:border-white/20 hover:bg-white/[0.08]"
        >
          Open PostHog ↗
        </a>
      </motion.div>

      {/* Live visitors indicator */}
      <motion.div variants={itemVariants}>
        <GlassCard className="px-6 py-4" glow="rgba(34, 211, 238, 0.1)" hover={false}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-3 w-3 rounded-full bg-emerald-400" />
              <div className="absolute inset-0 h-3 w-3 animate-ping rounded-full bg-emerald-400 opacity-75" />
            </div>
            <span className="text-sm text-white/70">
              <span className="text-lg font-bold text-white">{data?.liveVisitors ?? "—"}</span>
              {" "}visitors online now
            </span>
          </div>
        </GlassCard>
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Unique Visitors (7d)"
          value={isLoading ? "..." : (data?.uniqueVisitors.total.toLocaleString() ?? "—")}
          change={data?.uniqueVisitors.change ?? 0}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M3 17.5c0-3.5 3.134-5.5 7-5.5s7 2 7 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
        <MetricCard
          label="Pageviews (7d)"
          value={isLoading ? "..." : (data?.pageviews.total.toLocaleString() ?? "—")}
          change={data?.pageviews.change ?? 0}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M7 10h6M7 13h4M7 7h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
        <MetricCard
          label="Avg Session"
          value={isLoading ? "..." : (data?.sessions.avgDuration ?? "—")}
          change={0}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6v4l2.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          }
        />
        <MetricCard
          label="Bounce Rate"
          value={isLoading ? "..." : `${data?.sessions.bounceRate ?? "—"}%`}
          change={0}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M4 16l4-4 3 3 5-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
        />
      </motion.div>

      {/* Top Pages & Top Referrers side by side */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top Pages */}
        <motion.div variants={itemVariants}>
          <GlassCard className="p-6" hover={false}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">
              Top Pages
            </h2>
            <div className="space-y-3">
              {isLoading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-8 rounded bg-white/[0.04] shimmer" />
                  ))}
                </div>
              ) : (
                data?.topPages.map((page, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-white/[0.02] px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-medium text-white/30">{i + 1}.</span>
                      <span className="truncate text-sm text-white/80">{page.path}</span>
                      <span className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-white/40">
                        {page.site}
                      </span>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-white/60">
                      {page.views.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </motion.div>

        {/* Top Referrers */}
        <motion.div variants={itemVariants}>
          <GlassCard className="p-6" hover={false}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">
              Top Referrers
            </h2>
            <div className="space-y-3">
              {isLoading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-8 rounded bg-white/[0.04] shimmer" />
                  ))}
                </div>
              ) : (
                data?.topReferrers.map((ref, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-white/[0.02] px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-white/30">{i + 1}.</span>
                      <span className="text-sm text-white/80">{ref.source}</span>
                    </div>
                    <span className="text-sm font-medium text-white/60">
                      {ref.visitors.toLocaleString()} visitors
                    </span>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Visitor trend chart placeholder */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6" hover={false}>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">
            Visitors (last 7 days)
          </h2>
          <div className="flex h-32 items-end gap-1">
            {(data?.uniqueVisitors.daily ?? [45, 62, 58, 71, 89, 76, 94]).map((val, i) => {
              const max = Math.max(...(data?.uniqueVisitors.daily ?? [45, 62, 58, 71, 89, 76, 94]));
              const height = (val / max) * 100;
              return (
                <div key={i} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-t bg-gradient-to-t from-indigo-500/60 to-indigo-400/80 transition-all duration-500"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-[9px] text-white/30">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
                  </span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
