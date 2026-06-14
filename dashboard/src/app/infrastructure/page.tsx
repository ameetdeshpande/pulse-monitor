"use client";

import { motion } from "framer-motion";
import { GlassCard } from "@/components/cards/GlassCard";
import { CircularGauge } from "@/components/gauges/CircularGauge";

// --- Mock Data ---

const systemInfo = {
  hostname: "otel-monitor-prod-01",
  os: "Ubuntu 22.04.4 LTS",
  kernel: "5.15.0-92-generic",
  uptime: "45 days, 12 hours",
  ip: "10.0.1.42",
  cores: 8,
  ram: "32 GB",
};

const networkIO = {
  bytesIn: "45.2 Mbps",
  bytesOut: "12.8 Mbps",
  packetsIn: "32.4k/s",
  packetsOut: "18.1k/s",
  connections: 847,
};

const topProcesses = [
  { pid: 1842, name: "python3", cpu: 23.4, mem: 12.1, command: "python3 /app/main.py" },
  { pid: 2910, name: "node", cpu: 12.1, mem: 8.4, command: "node /srv/app-two/server.js" },
  { pid: 1201, name: "mongod", cpu: 8.2, mem: 18.7, command: "/usr/bin/mongod --config /etc/mongod.conf" },
  { pid: 983, name: "nginx", cpu: 4.1, mem: 2.3, command: "nginx: worker process" },
  { pid: 1567, name: "otelcol", cpu: 2.3, mem: 3.8, command: "/usr/local/bin/otelcol --config /etc/otel/config.yaml" },
];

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

export default function InfrastructurePage() {
  return (
    <motion.div
      className="flex flex-col gap-8 p-6 lg:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold tracking-tight text-white">Infrastructure</h1>
        <p className="mt-1 text-sm text-white/50">VM health and system resource monitoring</p>
      </motion.div>

      {/* Circular Gauges Row */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-8" hover={false}>
          <div className="flex flex-wrap items-center justify-center gap-12 sm:justify-around">
            <CircularGauge value={34} label="CPU Usage" size={160} color="#4facfe" />
            <CircularGauge value={67} label="Memory" size={160} color="#f093fb" />
            <CircularGauge value={45} label="Disk" size={160} color="#667eea" />
          </div>
        </GlassCard>
      </motion.div>

      {/* System Info + Network I/O Row */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* System Info Card */}
        <GlassCard className="p-6" hover={false}>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">System Information</h2>
          <div className="grid grid-cols-2 gap-y-3 gap-x-6">
            {[
              { label: "Hostname", value: systemInfo.hostname },
              { label: "OS", value: systemInfo.os },
              { label: "Kernel", value: systemInfo.kernel },
              { label: "Uptime", value: systemInfo.uptime },
              { label: "IP Address", value: systemInfo.ip },
              { label: "CPU Cores", value: String(systemInfo.cores) },
              { label: "RAM", value: systemInfo.ram },
            ].map((item) => (
              <div key={item.label} className="flex flex-col gap-0.5">
                <span className="text-[10px] font-medium uppercase tracking-wider text-white/35">{item.label}</span>
                <span className="text-sm font-medium text-white/80">{item.value}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Network I/O Card */}
        <GlassCard className="p-6" hover={false}>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">Network I/O</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-white/[0.04] p-4">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-emerald-400">
                  <path d="M8 12V4M5 7l3-3 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-[10px] font-medium uppercase tracking-wider text-white/35">Inbound</span>
              </div>
              <p className="mt-2 text-xl font-bold text-white">{networkIO.bytesIn}</p>
              <p className="text-xs text-white/40">{networkIO.packetsIn} packets</p>
            </div>
            <div className="rounded-xl bg-white/[0.04] p-4">
              <div className="flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-blue-400">
                  <path d="M8 4v8M5 9l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="text-[10px] font-medium uppercase tracking-wider text-white/35">Outbound</span>
              </div>
              <p className="mt-2 text-xl font-bold text-white">{networkIO.bytesOut}</p>
              <p className="text-xs text-white/40">{networkIO.packetsOut} packets</p>
            </div>
            <div className="col-span-2 rounded-xl bg-white/[0.04] p-4">
              <span className="text-[10px] font-medium uppercase tracking-wider text-white/35">Active Connections</span>
              <p className="mt-1 text-2xl font-bold text-white">{networkIO.connections}</p>
            </div>
          </div>
        </GlassCard>
      </motion.div>

      {/* Top Processes */}
      <motion.div variants={itemVariants}>
        <GlassCard className="p-6" hover={false}>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/40">Top Processes</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-left">
                  <th className="pb-3 pr-4 text-[10px] font-medium uppercase tracking-wider text-white/35">PID</th>
                  <th className="pb-3 pr-4 text-[10px] font-medium uppercase tracking-wider text-white/35">Process</th>
                  <th className="pb-3 pr-4 text-[10px] font-medium uppercase tracking-wider text-white/35">CPU %</th>
                  <th className="pb-3 pr-4 text-[10px] font-medium uppercase tracking-wider text-white/35">MEM %</th>
                  <th className="pb-3 text-[10px] font-medium uppercase tracking-wider text-white/35">Command</th>
                </tr>
              </thead>
              <tbody>
                {topProcesses.map((proc) => (
                  <tr key={proc.pid} className="border-b border-white/[0.03] last:border-0">
                    <td className="py-3 pr-4 font-mono text-xs text-white/50">{proc.pid}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs font-medium text-white/80">
                        {proc.name}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                            style={{ width: `${proc.cpu}%` }}
                          />
                        </div>
                        <span className="text-xs text-white/60">{proc.cpu}%</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-400"
                            style={{ width: `${proc.mem}%` }}
                          />
                        </div>
                        <span className="text-xs text-white/60">{proc.mem}%</span>
                      </div>
                    </td>
                    <td className="py-3 font-mono text-xs text-white/40 max-w-[200px] truncate">
                      {proc.command}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
