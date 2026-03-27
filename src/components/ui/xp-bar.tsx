"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { levelFromXp, formatNumber } from "@/lib/utils";
import { Star } from "lucide-react";

interface XpBarProps {
  totalXp: number;
  className?: string;
  compact?: boolean;
}

export function XpBar({ totalXp, className, compact = false }: XpBarProps) {
  const { level, currentXp, requiredXp, progress } = levelFromXp(totalXp);

  if (compact) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <div className="flex items-center gap-1">
          <Star className="w-3.5 h-3.5 text-cave-yellow fill-cave-yellow" />
          <span className="text-xs font-bold text-cave-yellow">{level}</span>
        </div>
        <div className="flex-1 h-1.5 bg-cave-bg-tertiary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-cave-neon rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-cave-yellow/10 border border-cave-yellow/20">
            <Star className="w-4 h-4 text-cave-yellow fill-cave-yellow" />
          </div>
          <div>
            <p className="text-sm font-bold text-cave-text">Nível {level}</p>
            <p className="text-[10px] text-cave-text-tertiary">
              {formatNumber(currentXp)} / {formatNumber(requiredXp)} XP
            </p>
          </div>
        </div>
        <span className="text-xs text-cave-text-secondary font-medium">
          {formatNumber(totalXp)} XP total
        </span>
      </div>
      <div className="h-2.5 bg-cave-bg-tertiary rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-cave-neon-dim to-cave-neon rounded-full shadow-[0_0_8px_rgba(0,255,136,0.4)]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
