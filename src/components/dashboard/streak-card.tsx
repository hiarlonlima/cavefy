"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakCardProps {
  streak: number;
  longestStreak: number;
}

const streakTiers = [
  { min: 0, label: "Iniciante", color: "text-cave-text-secondary" },
  { min: 3, label: "Aquecendo", color: "text-cave-yellow" },
  { min: 7, label: "Em chamas", color: "text-cave-orange" },
  { min: 14, label: "Imparável", color: "text-cave-orange" },
  { min: 30, label: "Lendário", color: "text-cave-red" },
  { min: 100, label: "Imortal", color: "text-cave-purple" },
];

function getStreakTier(streak: number) {
  return [...streakTiers].reverse().find((t) => streak >= t.min) ?? streakTiers[0];
}

export function StreakCard({ streak, longestStreak }: StreakCardProps) {
  const tier = getStreakTier(streak);
  const nextTier = streakTiers.find((t) => t.min > streak);
  const progress = nextTier ? ((streak - (tier.min)) / (nextTier.min - tier.min)) * 100 : 100;

  return (
    <div className="cave-card p-4">
      <div className="flex items-center gap-3">
        <motion.div
          className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center",
            streak >= 7 ? "bg-cave-orange/15 border border-cave-orange/20" : "bg-cave-bg-tertiary border border-cave-border"
          )}
          animate={streak >= 7 ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Flame className={cn(
            "w-6 h-6",
            streak >= 30 ? "text-cave-red" : streak >= 7 ? "text-cave-orange" : "text-cave-text-tertiary"
          )} />
        </motion.div>
        <div className="flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-cave-text">{streak}</span>
            <span className="text-xs text-cave-text-secondary">dias seguidos</span>
          </div>
          <p className={cn("text-xs font-medium", tier.color)}>{tier.label}</p>
        </div>
      </div>

      {nextTier && (
        <div className="mt-3 space-y-1">
          <div className="flex justify-between text-[10px] text-cave-text-tertiary">
            <span>{tier.label}</span>
            <span>{nextTier.label} ({nextTier.min} dias)</span>
          </div>
          <div className="h-1.5 bg-cave-bg-tertiary rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-cave-orange rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between text-[10px] text-cave-text-tertiary">
        <span>Maior sequência: <span className="text-cave-text font-medium">{longestStreak} dias</span></span>
      </div>
    </div>
  );
}
