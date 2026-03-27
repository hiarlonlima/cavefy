"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  color?: "green" | "cyan" | "purple" | "orange" | "yellow" | "pink";
  className?: string;
}

const iconColorMap = {
  green: "text-cave-neon bg-cave-neon/10",
  cyan: "text-cave-cyan bg-cave-cyan/10",
  purple: "text-cave-purple bg-cave-purple/10",
  orange: "text-cave-orange bg-cave-orange/10",
  yellow: "text-cave-yellow bg-cave-yellow/10",
  pink: "text-cave-pink bg-cave-pink/10",
};

export function StatCard({ label, value, change, changeType = "neutral", icon: Icon, color = "green", className }: StatCardProps) {
  return (
    <motion.div
      className={cn("cave-card p-4", className)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-cave-text-secondary mb-1">{label}</p>
          <p className="text-2xl font-bold text-cave-text">{value}</p>
          {change && (
            <p className={cn(
              "text-xs mt-1 font-medium",
              changeType === "positive" && "text-cave-neon",
              changeType === "negative" && "text-cave-red",
              changeType === "neutral" && "text-cave-text-secondary"
            )}>
              {change}
            </p>
          )}
        </div>
        <div className={cn("p-2.5 rounded-xl", iconColorMap[color])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  );
}
