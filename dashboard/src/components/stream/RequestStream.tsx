"use client";

import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";

interface RequestEntry {
  id: string;
  method: string;
  path: string;
  service: string;
  status: number;
  latency: number;
  timestamp: string;
}

interface RequestStreamProps {
  requests: RequestEntry[];
}

const METHOD_COLORS: Record<string, string> = {
  GET: "bg-emerald-500/20 text-emerald-300",
  POST: "bg-blue-500/20 text-blue-300",
  PUT: "bg-amber-500/20 text-amber-300",
  PATCH: "bg-orange-500/20 text-orange-300",
  DELETE: "bg-red-500/20 text-red-300",
};

function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return "#00d4aa";
  if (status >= 300 && status < 400) return "#38bdf8";
  if (status >= 400 && status < 500) return "#ffd93d";
  return "#ff6b6b";
}

export function RequestStream({ requests }: RequestStreamProps) {
  const visibleRequests = requests.slice(0, 20);

  return (
    <div className="flex flex-col gap-1 overflow-hidden">
      <AnimatePresence initial={false}>
        {visibleRequests.map((req) => (
          <motion.div
            key={req.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 35 }}
            className="flex items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-2 text-xs"
          >
            {/* Method badge */}
            <span
              className={clsx(
                "w-14 shrink-0 rounded px-1.5 py-0.5 text-center text-[10px] font-bold uppercase",
                METHOD_COLORS[req.method] ?? "bg-white/10 text-white/60"
              )}
            >
              {req.method}
            </span>

            {/* Path */}
            <span className="min-w-0 flex-1 truncate font-mono text-white/70">
              {req.path}
            </span>

            {/* Service */}
            <span className="hidden shrink-0 text-white/40 sm:block">
              {req.service}
            </span>

            {/* Latency */}
            <span className="w-16 shrink-0 text-right font-mono text-white/50">
              {req.latency}ms
            </span>

            {/* Status indicator dot */}
            <div
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: getStatusColor(req.status) }}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
