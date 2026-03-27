"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  color?: "green" | "cyan" | "purple" | "orange" | "yellow" | "pink";
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  label?: string;
  glow?: boolean;
  animated?: boolean;
  className?: string;
}

const colorMap = {
  green: { bar: "bg-cave-neon", glow: "shadow-[0_0_10px_rgba(0,255,136,0.4)]" },
  cyan: { bar: "bg-cave-cyan", glow: "shadow-[0_0_10px_rgba(0,229,255,0.4)]" },
  purple: { bar: "bg-cave-purple", glow: "shadow-[0_0_10px_rgba(180,74,255,0.4)]" },
  orange: { bar: "bg-cave-orange", glow: "shadow-[0_0_10px_rgba(255,138,0,0.4)]" },
  yellow: { bar: "bg-cave-yellow", glow: "shadow-[0_0_10px_rgba(255,214,0,0.4)]" },
  pink: { bar: "bg-cave-pink", glow: "shadow-[0_0_10px_rgba(255,45,120,0.4)]" },
};

const sizeMap = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };

export function ProgressBar({
  value,
  color = "green",
  size = "md",
  showLabel = false,
  label,
  glow = false,
  animated = true,
  className,
}: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), 100);
  const { bar, glow: glowClass } = colorMap[color];

  return (
    <div className={cn("w-full", className)}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-xs text-cave-text-secondary">{label}</span>}
          {showLabel && <span className="text-xs text-cave-text-secondary">{Math.round(clamped)}%</span>}
        </div>
      )}
      <div className={cn("w-full bg-cave-bg-tertiary rounded-full overflow-hidden", sizeMap[size])}>
        <motion.div
          className={cn("h-full rounded-full", bar, glow && glowClass)}
          initial={animated ? { width: 0 } : false}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
