"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Flame,
  Trophy,
  CheckSquare,
  Timer,
  Target,
  Zap,
  Lock,
  Star,
  Wallet,
  Coins,
  X,
} from "lucide-react";
import { useUserStore } from "@/stores/use-user-store";
import { useHabitsStore } from "@/stores/use-habits-store";
import { useTasksStore } from "@/stores/use-tasks-store";
import { useGoalsStore } from "@/stores/use-goals-store";
import { useFinanceStore } from "@/stores/use-finance-store";
import {
  useAchievementsStore,
  ACHIEVEMENTS,
  type AchievementDef,
  type UserAchievement,
} from "@/stores/use-achievements-store";

const iconMap: Record<string, React.ElementType> = {
  Flame,
  Trophy,
  CheckSquare,
  Timer,
  Target,
  Zap,
  Star,
  Wallet,
  Coins,
  Lock,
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

function AchievementCard({
  def,
  userAch,
}: {
  def: AchievementDef;
  userAch: UserAchievement;
}) {
  const rarity = rarityConfig[def.rarity];
  const Icon = iconMap[def.icon] || Star;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "p-4 rounded-2xl border transition-all relative overflow-hidden",
        userAch.unlocked
          ? cn("bg-gradient-to-br", rarity.bg, rarity.border, rarity.glow)
          : "bg-cave-card border-cave-border opacity-60"
      )}
    >
      {!userAch.unlocked && (
        <div className="absolute top-3 right-3">
          <Lock className="w-4 h-4 text-cave-text-tertiary" />
        </div>
      )}

      <div className="flex items-start gap-3">
        <div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
            userAch.unlocked
              ? cn(rarity.bg, "border", rarity.border)
              : "bg-cave-bg-tertiary border border-cave-border"
          )}
        >
          <Icon
            className={cn(
              "w-6 h-6",
              userAch.unlocked ? rarity.color : "text-cave-text-tertiary"
            )}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              "text-sm font-semibold",
              userAch.unlocked ? "text-cave-text" : "text-cave-text-secondary"
            )}
          >
            {def.name}
          </h3>
          <p className="text-xs text-cave-text-tertiary mt-0.5">
            {def.description}
          </p>

          <div className="flex items-center gap-2 mt-2">
            <span
              className={cn(
                "text-[10px] font-bold px-2 py-0.5 rounded-md",
                rarity.bg,
                rarity.color
              )}
            >
              {rarity.label}
            </span>
            {userAch.unlocked && userAch.unlockedAt && (
              <span className="text-[10px] text-cave-text-tertiary">
                Desbloqueado em {userAch.unlockedAt}
              </span>
            )}
            {userAch.unlocked && (
              <span className="text-[10px] text-cave-neon font-medium ml-auto">
                +{def.xpReward} XP
              </span>
            )}
          </div>

          {!userAch.unlocked && (
            <div className="mt-2">
              <div className="flex justify-between text-[10px] text-cave-text-tertiary mb-1">
                <span>
                  {Math.min(userAch.progress, def.maxProgress)}/{def.maxProgress}
                </span>
                <span>
                  {Math.min(
                    100,
                    Math.round((userAch.progress / def.maxProgress) * 100)
                  )}
                  %
                </span>
              </div>
              <div className="h-1.5 bg-cave-bg-tertiary rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    rarity.color.replace("text-", "bg-")
                  )}
                  style={{
                    width: `${Math.min(
                      100,
                      (userAch.progress / def.maxProgress) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function UnlockToast({
  def,
  onClose,
}: {
  def: AchievementDef;
  onClose: () => void;
}) {
  const rarity = rarityConfig[def.rarity];
  const Icon = iconMap[def.icon] || Star;

  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.9 }}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-2xl border bg-gradient-to-r",
        rarity.bg,
        rarity.border,
        rarity.glow
      )}
    >
      <div
        className={cn(
          "w-10 h-10 rounded-xl flex items-center justify-center",
          rarity.bg,
          "border",
          rarity.border
        )}
      >
        <Icon className={cn("w-5 h-5", rarity.color)} />
      </div>
      <div className="flex-1">
        <p className="text-[10px] text-cave-neon font-bold uppercase tracking-wider">
          Conquista Desbloqueada!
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

export default function AchievementsPage() {
  const userId = useUserStore((s) => s.id);
  const userXp = useUserStore((s) => s.xp);
  const userCoins = useUserStore((s) => s.coins);
  const userLevel = useUserStore((s) => s.level);
  const userStreak = useUserStore((s) => s.streak);
  const userLongestStreak = useUserStore((s) => s.longestStreak);
  const userDiscipline = useUserStore((s) => s.disciplineScore);
  const addXp = useUserStore((s) => s.addXp);
  const addCoins = useUserStore((s) => s.addCoins);

  const habits = useHabitsStore((s) => s.habits);
  const tasks = useTasksStore((s) => s.tasks);
  const goals = useGoalsStore((s) => s.goals);
  const transactions = useFinanceStore((s) => s.transactions);

  const initUser = useAchievementsStore((s) => s.initUser);
  const checkAll = useAchievementsStore((s) => s.checkAll);
  const allUserAchievements = useAchievementsStore((s) => s.userAchievements);
  const userAchievements = allUserAchievements[userId] || [];
  const newlyUnlocked = useAchievementsStore((s) => s.newlyUnlocked);
  const clearNewlyUnlocked = useAchievementsStore(
    (s) => s.clearNewlyUnlocked
  );

  // Init user achievements on mount
  useEffect(() => {
    if (userId) initUser(userId);
  }, [userId, initUser]);

  // Check achievements whenever relevant state changes
  // Use refs for xp/coins to avoid infinite loop (checkAll grants xp/coins which would re-trigger)
  const xpRef = useRef(userXp);
  const coinsRef = useRef(userCoins);
  xpRef.current = userXp;
  coinsRef.current = userCoins;

  useEffect(() => {
    if (!userId) return;

    const today = new Date().toISOString().split("T")[0];
    const completedHabits = habits.filter((h) => h.completedToday).length;
    const completedTasks = tasks.filter((t) => t.status === "DONE").length;
    const tasksCompletedToday = tasks.filter(
      (t) => t.status === "DONE" && t.completedAt?.startsWith(today)
    ).length;
    const completedGoals = goals.filter((g) => g.completed).length;
    const incomeTransactions = transactions.filter((t) => t.type === "income");
    const balance =
      transactions.reduce(
        (acc, t) => acc + (t.type === "income" ? t.amount : -t.amount),
        0
      );

    const result = checkAll(userId, {
      habitsCompleted: completedHabits,
      tasksCompleted: completedTasks,
      tasksCompletedToday,
      streak: userStreak,
      longestStreak: userLongestStreak,
      focusSessions: 0,
      goalsCompleted: completedGoals,
      level: userLevel,
      disciplineScore: userDiscipline,
      totalXp: xpRef.current,
      totalCoins: coinsRef.current,
      hasIncome: incomeTransactions.length > 0,
      balance,
    });

    if (result.xpEarned > 0) addXp(result.xpEarned);
    if (result.coinsEarned > 0) addCoins(result.coinsEarned);
  }, [
    userId,
    habits,
    tasks,
    goals,
    transactions,
    userStreak,
    userLongestStreak,
    userLevel,
    userDiscipline,
    checkAll,
    addXp,
    addCoins,
  ]);

  const unlocked = ACHIEVEMENTS.filter((def) => {
    const ach = userAchievements.find((a) => a.id === def.id);
    return ach?.unlocked;
  });
  const locked = ACHIEVEMENTS.filter((def) => {
    const ach = userAchievements.find((a) => a.id === def.id);
    return !ach?.unlocked;
  });

  const totalCount = ACHIEVEMENTS.length;
  const unlockedCount = unlocked.length;
  const progressPct =
    totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Toast notifications */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] w-full max-w-md space-y-2 px-4">
        <AnimatePresence>
          {newlyUnlocked.map((achId) => {
            const def = ACHIEVEMENTS.find((a) => a.id === achId);
            if (!def) return null;
            return (
              <UnlockToast
                key={achId}
                def={def}
                onClose={clearNewlyUnlocked}
              />
            );
          })}
        </AnimatePresence>
      </div>

      <div>
        <h1 className="text-xl font-bold text-cave-text">Conquistas</h1>
        <p className="text-sm text-cave-text-secondary mt-0.5">
          {unlockedCount}/{totalCount} desbloqueadas
        </p>
      </div>

      {/* Progress overview */}
      <div className="cave-card p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-cave-text-secondary">
            Progresso geral
          </span>
          <span className="text-xs font-bold text-cave-neon">{progressPct}%</span>
        </div>
        <div className="h-2.5 bg-cave-bg-tertiary rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-cave-neon-dim to-cave-neon rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1 }}
          />
        </div>
        <div className="flex items-center justify-between mt-3 text-[10px]">
          <span className="text-cave-text-tertiary">
            {unlocked.filter((a) => a.rarity === "common").length} Comum
          </span>
          <span className="text-cave-cyan">
            {unlocked.filter((a) => a.rarity === "rare").length} Raro
          </span>
          <span className="text-cave-purple">
            {unlocked.filter((a) => a.rarity === "epic").length} Épico
          </span>
          <span className="text-cave-yellow">
            {unlocked.filter((a) => a.rarity === "legendary").length} Lendário
          </span>
        </div>
      </div>

      {/* Unlocked */}
      {unlocked.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-cave-neon flex items-center gap-2">
            <Trophy className="w-4 h-4" /> Desbloqueadas
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {unlocked.map((def) => {
              const ach = userAchievements.find((a) => a.id === def.id)!;
              return (
                <AchievementCard key={def.id} def={def} userAch={ach} />
              );
            })}
          </div>
        </div>
      )}

      {/* Locked */}
      {locked.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-cave-text-secondary flex items-center gap-2">
            <Lock className="w-4 h-4" /> Em progresso
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {locked.map((def) => {
              const ach = userAchievements.find((a) => a.id === def.id) || {
                id: def.id,
                progress: 0,
                unlocked: false,
                rewardClaimed: false,
              };
              return (
                <AchievementCard key={def.id} def={def} userAch={ach} />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
