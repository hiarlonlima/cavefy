"use client";

import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Flame, Trophy, CheckSquare, Timer, Target, Zap, Star, Wallet, Coins, X,
} from "lucide-react";
import {
  useAchievementsStore,
  ACHIEVEMENTS,
  type AchievementDef,
} from "@/stores/use-achievements-store";

const iconMap: Record<string, React.ElementType> = {
  Flame, Trophy, CheckSquare, Timer, Target, Zap, Star, Wallet, Coins,
};

const rarityConfig = {
  common: {
    color: "text-cave-text-secondary",
    bg: "bg-cave-text-secondary/10",
    border: "border-cave-text-secondary/20",
    label: "Comum",
    glow: "",
  },
  rare: {
    color: "text-cave-cyan",
    bg: "bg-cave-cyan/10",
    border: "border-cave-cyan/20",
    label: "Raro",
    glow: "shadow-[0_0_12px_rgba(0,229,255,0.2)]",
  },
  epic: {
    color: "text-cave-purple",
    bg: "bg-cave-purple/10",
    border: "border-cave-purple/20",
    label: "Épico",
    glow: "shadow-[0_0_12px_rgba(180,74,255,0.2)]",
  },
  legendary: {
    color: "text-cave-yellow",
    bg: "bg-cave-yellow/10",
    border: "border-cave-yellow/20",
    label: "Lendário",
    glow: "shadow-[0_0_16px_rgba(255,214,0,0.3)]",
  },
};

function Toast({ def, onClose }: { def: AchievementDef; onClose: () => void }) {
  const rarity = rarityConfig[def.rarity];
  const Icon = iconMap[def.icon] || Star;

  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.9 }}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-2xl border bg-gradient-to-r backdrop-blur-lg",
        rarity.bg, rarity.border, rarity.glow
      )}
    >
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", rarity.bg, "border", rarity.border)}>
        <Icon className={cn("w-5 h-5", rarity.color)} />
      </div>
      <div className="flex-1">
        <p className="text-[10px] text-cave-neon font-bold uppercase tracking-wider">
          🏆 Conquista Desbloqueada!
        </p>
        <p className="text-sm font-semibold text-cave-text">{def.name}</p>
        <p className="text-[10px] text-cave-text-tertiary">
          +{def.xpReward} XP · +{def.coinsReward} moedas
        </p>
      </div>
      <button onClick={onClose}>
        <X className="w-4 h-4 text-cave-text-tertiary hover:text-cave-text" />
      </button>
    </motion.div>
  );
}

export function AchievementToasts() {
  const newlyUnlocked = useAchievementsStore((s) => s.newlyUnlocked);
  const clearNewlyUnlocked = useAchievementsStore((s) => s.clearNewlyUnlocked);

  const handleClose = useCallback(() => {
    clearNewlyUnlocked();
  }, [clearNewlyUnlocked]);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] w-full max-w-md space-y-2 px-4 pointer-events-none">
      <AnimatePresence>
        {newlyUnlocked.map((achId) => {
          const def = ACHIEVEMENTS.find((a) => a.id === achId);
          if (!def) return null;
          return (
            <div key={achId} className="pointer-events-auto">
              <Toast def={def} onClose={handleClose} />
            </div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
