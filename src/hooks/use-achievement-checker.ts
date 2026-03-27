"use client";

import { useEffect, useRef } from "react";
import { useUserStore } from "@/stores/use-user-store";
import { useHabitsStore } from "@/stores/use-habits-store";
import { useTasksStore } from "@/stores/use-tasks-store";
import { useGoalsStore } from "@/stores/use-goals-store";
import { useFinanceStore } from "@/stores/use-finance-store";
import { useAchievementsStore } from "@/stores/use-achievements-store";
import { useRankingStore } from "@/stores/use-ranking-store";

/**
 * Global hook that checks achievements and syncs ranking whenever relevant state changes.
 * Should be called once in the app layout.
 */
export function useAchievementChecker() {
  const userId = useUserStore((s) => s.id);
  const userName = useUserStore((s) => s.name);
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
  const syncUserStats = useRankingStore((s) => s.syncUserStats);

  // Use refs for xp/coins to avoid infinite loop
  const xpRef = useRef(userXp);
  const coinsRef = useRef(userCoins);
  xpRef.current = userXp;
  coinsRef.current = userCoins;

  // Init achievements for user
  useEffect(() => {
    if (userId) initUser(userId);
  }, [userId, initUser]);

  // Check achievements on state changes
  useEffect(() => {
    if (!userId) return;

    const today = new Date().toISOString().split("T")[0];
    const completedHabits = habits.filter((h) => h.completedToday).length;
    const completedTasks = tasks.filter((t) => t.status === "DONE").length;
    const tasksCompletedToday = tasks.filter(
      (t) => t.status === "DONE" && t.completedAt?.startsWith(today)
    ).length;
    const completedGoals = goals.filter((g) => g.completed).length;
    const hasIncome = transactions.some((t) => t.type === "income");
    const balance = transactions.reduce(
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
      hasIncome,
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

  // Sync ranking on stat changes
  useEffect(() => {
    if (!userId) return;
    syncUserStats({
      userId,
      name: userName,
      xp: userXp,
      level: userLevel,
      streak: userStreak,
      longestStreak: userLongestStreak,
      disciplineScore: userDiscipline,
      lastUpdated: new Date().toISOString(),
    });
  }, [userId, userName, userXp, userLevel, userStreak, userLongestStreak, userDiscipline, syncUserStats]);
}
