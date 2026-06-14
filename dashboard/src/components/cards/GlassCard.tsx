"use client";

import { motion } from "framer-motion";
import { clsx } from "clsx";
import { type ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: string;
  hover?: boolean;
}

export function GlassCard({
  children,
  className,
  glow,
  hover = true,
}: GlassCardProps) {
  return (
    <motion.div
      className={clsx(
        "relative rounded-2xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl",
        "shadow-[0_8px_32px_rgba(0,0,0,0.12)]",
        className
      )}
      whileHover={
        hover
          ? {
              scale: 1.02,
              borderColor: "rgba(255, 255, 255, 0.16)",
            }
          : undefined
      }
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      style={
        glow
          ? {
              boxShadow: `0 8px 32px rgba(0,0,0,0.12), 0 0 60px -12px ${glow}`,
            }
          : undefined
      }
    >
      {/* Subtle inner highlight */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b from-white/[0.06] to-transparent" />
      <div className="relative">{children}</div>
    </motion.div>
  );
}
