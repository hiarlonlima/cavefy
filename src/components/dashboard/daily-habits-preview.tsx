"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHabitsStore } from "@/stores/use-habits-store";
import { Check, Flame, ChevronRight } from "lucide-react";
import Link from "next/link";

export function DailyHabitsPreview() {
  const allHabits = useHabitsStore((s) => s.habits);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const habits = allHabits.filter((h) => !h.isArchived);
  const completed = habits.filter((h) => h.completedToday).length;
  const total = habits.length;
  const progress = total > 0 ? (completed / total) * 100 : 0;

  return (
    <div className="cave-card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-cave-text">Hábitos de Hoje</h3>
          <p className="text-xs text-cave-text-secondary mt-0.5">
            {completed}/{total} concluídos
          </p>
        </div>
        <Link href="/habits" className="flex items-center gap-1 text-xs text-cave-neon hover:underline">
          Ver todos <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {/* Progress ring */}
      <div className="flex items-center gap-4">
        <div className="relative w-14 h-14 flex-shrink-0">
          <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r="24" fill="none" strokeWidth="3" className="stroke-cave-bg-tertiary" />
            <motion.circle
              cx="28" cy="28" r="24" fill="none" strokeWidth="3"
              strokeLinecap="round"
              className="stroke-cave-neon"
              style={{ filter: "drop-shadow(0 0 4px rgba(0,255,136,0.5))" }}
              strokeDasharray={150.8}
              initial={{ strokeDashoffset: 150.8 }}
              animate={{ strokeDashoffset: 150.8 - (150.8 * progress) / 100 }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-cave-neon">{Math.round(progress)}%</span>
          </div>
        </div>
        <div className="flex-1 h-1.5 bg-cave-bg-tertiary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-cave-neon-dim to-cave-neon rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Habit list */}
      <div className="space-y-2">
        {habits.slice(0, 5).map((habit, i) => (
          <motion.div
            key={habit.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              "flex items-center gap-3 p-2.5 rounded-xl transition-all cursor-pointer",
              habit.completedToday
                ? "bg-cave-neon/5 border border-cave-neon/10"
                : "bg-cave-bg-tertiary/50 border border-transparent hover:border-cave-border"
            )}
            onClick={() => toggleHabit(habit.id)}
          >
            <div
              className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all",
                habit.completedToday
                  ? "bg-cave-neon text-cave-bg"
                  : "border border-cave-border bg-cave-bg-secondary"
              )}
            >
              {habit.completedToday && <Check className="w-4 h-4" strokeWidth={3} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className={cn(
                "text-sm font-medium truncate",
                habit.completedToday ? "text-cave-text-secondary line-through" : "text-cave-text"
              )}>
                {habit.name}
              </p>
            </div>
            {habit.currentStreak > 0 && (
              <div className="flex items-center gap-1 text-cave-orange">
                <Flame className="w-3 h-3" />
                <span className="text-[10px] font-bold">{habit.currentStreak}</span>
              </div>
            )}
            <span className="text-[10px] text-cave-neon font-medium">+{habit.xpReward}xp</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
