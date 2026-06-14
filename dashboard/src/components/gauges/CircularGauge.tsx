"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
} from "framer-motion";

interface CircularGaugeProps {
  value: number;
  label: string;
  size?: number;
  color?: string;
}

export function CircularGauge({
  value,
  label,
  size = 160,
  color = "#00d4aa",
}: CircularGaugeProps) {
  const strokeWidth = size * 0.08;
  const radius = (size - strokeWidth) / 2 - 4;
  const circumference = 2 * Math.PI * radius;

  // 270-degree arc = 75% of full circle
  const arcLength = circumference * 0.75;

  const motionValue = useMotionValue(0);
  const dashOffset = useTransform(motionValue, (latest) => {
    const progress = latest / 100;
    return arcLength - progress * arcLength;
  });

  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: 1.5,
      ease: [0.32, 0.72, 0, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest)),
    });
    return controls.stop;
  }, [value, motionValue]);

  const gradientId = `gauge-gradient-${label.replace(/\s+/g, "-")}`;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-[225deg]"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} stopOpacity={0.2} />
              <stop offset="100%" stopColor={color} stopOpacity={1} />
            </linearGradient>
          </defs>

          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
          />

          {/* Active arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            style={{ strokeDashoffset: dashOffset }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-bold text-white"
            style={{ fontSize: size * 0.2 }}
          >
            {displayValue}
          </span>
          <span
            className="text-white/40 font-medium"
            style={{ fontSize: size * 0.08 }}
          >
            %
          </span>
        </div>
      </div>

      <span className="text-xs font-medium uppercase tracking-wider text-white/50">
        {label}
      </span>
    </div>
  );
}
