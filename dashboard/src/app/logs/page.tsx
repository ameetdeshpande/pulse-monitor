"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/cards/GlassCard";
import { cn } from "@/lib/utils";

// --- Mock Data ---

type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG";

interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
}

const mockLogs: LogEntry[] = [];

const LEVEL_STYLES: Record<LogLevel, { badge: string; dot: string }> = {
  INFO: { badge: "bg-blue-500/15 text-blue-300 border-blue-500/20", dot: "bg-blue-400" },
  WARN: { badge: "bg-amber-500/15 text-amber-300 border-amber-500/20", dot: "bg-amber-400" },
  ERROR: { badge: "bg-red-500/15 text-red-300 border-red-500/20", dot: "bg-red-400" },
  DEBUG: { badge: "bg-purple-500/15 text-purple-300 border-purple-500/20", dot: "bg-purple-400" },
};

const SERVICES = ["All", "DhanveePharma", "Petty", "StorypointEch"];
const LEVELS: ("All" | LogLevel)[] = ["All", "INFO", "WARN", "ERROR", "DEBUG"];

// --- Animation Variants ---

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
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

export default function LogsPage() {
  const [selectedService, setSelectedService] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState<"All" | LogLevel>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLogs = mockLogs.filter((log) => {
    if (selectedService !== "All" && log.service !== selectedService) return false;
    if (selectedLevel !== "All" && log.level !== selectedLevel) return false;
    if (searchQuery && !log.message.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <motion.div
      className="flex flex-col gap-6 p-6 lg:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight text-white">Logs</h1>
        <p className="mt-1 text-sm text-white/50">Real-time log stream across all services</p>
      </motion.div>

      {/* Filter Bar */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-4" hover={false}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            {/* Service Filter */}
            <div className="flex flex-wrap gap-2">
              {SERVICES.map((svc) => (
                <button
                  key={svc}
                  onClick={() => setSelectedService(svc)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                    selectedService === svc
                      ? "bg-white/[0.12] text-white shadow-sm"
                      : "bg-white/[0.04] text-white/50 hover:bg-white/[0.08] hover:text-white/70"
                  )}
                >
                  {svc}
                </button>
              ))}
            </div>

            {/* Level Filter */}
            <div className="flex flex-wrap gap-1.5 lg:ml-4 lg:border-l lg:border-white/[0.08] lg:pl-4">
              {LEVELS.map((level) => (
                <button
                  key={level}
                  onClick={() => setSelectedLevel(level)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                    selectedLevel === level
                      ? "bg-white/[0.12] text-white shadow-sm"
                      : "bg-white/[0.04] text-white/50 hover:bg-white/[0.08] hover:text-white/70"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative lg:ml-auto">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              >
                <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M9.5 9.5L12.5 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                placeholder="Search logs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-white/[0.08] bg-white/[0.04] py-2 pl-9 pr-4 text-xs text-white placeholder-white/30 outline-none transition-colors focus:border-white/[0.16] focus:bg-white/[0.06] lg:w-64"
              />
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Log Stream */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-4" hover={false}>
          <div className="flex flex-col gap-1">
            {filteredLogs.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-sm text-white/40">
                No logs match the current filters
              </div>
            ) : (
              filteredLogs.map((log, index) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                  className="group flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-white/[0.03]"
                >
                  {/* Timestamp */}
                  <span className="shrink-0 font-mono text-[11px] text-white/30 pt-0.5">
                    {new Date(log.timestamp).toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                    <span className="text-white/15">.{log.timestamp.split(".")[1]?.replace("Z", "").slice(0, 3)}</span>
                  </span>

                  {/* Level Badge */}
                  <span className={cn(
                    "shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                    LEVEL_STYLES[log.level].badge
                  )}>
                    {log.level}
                  </span>

                  {/* Service Tag */}
                  <span className="shrink-0 rounded bg-white/[0.06] px-2 py-0.5 text-[10px] font-medium text-white/50">
                    {log.service}
                  </span>

                  {/* Message */}
                  <span className="min-w-0 flex-1 text-xs text-white/70 leading-relaxed">
                    {log.message}
                  </span>
                </motion.div>
              ))
            )}
          </div>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
