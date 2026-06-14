"use client";


type Status = "healthy" | "degraded" | "down";
type OrbSize = "sm" | "md" | "lg";

interface StatusOrbProps {
  status: Status;
  size?: OrbSize;
}

const STATUS_COLORS: Record<Status, string> = {
  healthy: "#00d4aa",
  degraded: "#ffd93d",
  down: "#ff6b6b",
};

const SIZE_MAP: Record<OrbSize, { outer: number; inner: number; ring: number }> = {
  sm: { outer: 24, inner: 8, ring: 16 },
  md: { outer: 36, inner: 12, ring: 24 },
  lg: { outer: 48, inner: 16, ring: 32 },
};

const PULSE_DURATION: Record<Status, string> = {
  healthy: "2s",
  degraded: "1.2s",
  down: "0.6s",
};

export function StatusOrb({ status, size = "md" }: StatusOrbProps) {
  const color = STATUS_COLORS[status];
  const dimensions = SIZE_MAP[size];
  const pulseDuration = PULSE_DURATION[status];

  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: dimensions.outer,
        height: dimensions.outer,
      }}
    >
      {/* Outer glow */}
      <div
        className="absolute inset-0 rounded-full opacity-20 blur-md"
        style={{ backgroundColor: color }}
      />

      {/* Animated pulse ring */}
      <div
        className="absolute animate-[statusPulse_var(--pulse-duration)_ease-in-out_infinite] rounded-full"
        style={
          {
            width: dimensions.ring,
            height: dimensions.ring,
            backgroundColor: color,
            "--pulse-duration": pulseDuration,
          } as React.CSSProperties
        }
      />

      {/* Inner solid circle */}
      <div
        className="relative rounded-full shadow-lg"
        style={{
          width: dimensions.inner,
          height: dimensions.inner,
          backgroundColor: color,
          boxShadow: `0 0 12px ${color}, 0 0 4px ${color}`,
        }}
      />
    </div>
  );
}
