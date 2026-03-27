import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AchievementId =
  | "first_habit"
  | "task_hunter_10"
  | "task_hunter_50"
  | "week_streak"
  | "month_streak"
  | "century_streak"
  | "focus_5_sessions"
  | "focus_master"
  | "goal_master"
  | "level_10"
  | "level_25"
  | "discipline_95"
  | "first_income"
  | "saver_1000"
  | "multitask_5"
  | "xp_1000"
  | "xp_10000"
  | "coins_500";

export interface AchievementDef {
  id: AchievementId;
  name: string;
  description: string;
  icon: string; // lucide icon name
  rarity: "common" | "rare" | "epic" | "legendary";
  maxProgress: number;
  xpReward: number;
  coinsReward: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first_habit", name: "Primeiro Passo", description: "Complete seu primeiro hábito", icon: "Flame", rarity: "common", maxProgress: 1, xpReward: 25, coinsReward: 10 },
  { id: "task_hunter_10", name: "Caçador de Tarefas", description: "Complete 10 tarefas", icon: "CheckSquare", rarity: "common", maxProgress: 10, xpReward: 50, coinsReward: 25 },
  { id: "task_hunter_50", name: "Exterminador de Tarefas", description: "Complete 50 tarefas", icon: "CheckSquare", rarity: "epic", maxProgress: 50, xpReward: 200, coinsReward: 100 },
  { id: "week_streak", name: "Semana de Fogo", description: "Mantenha um streak de 7 dias", icon: "Flame", rarity: "rare", maxProgress: 7, xpReward: 75, coinsReward: 35 },
  { id: "month_streak", name: "Imparável", description: "Streak de 30 dias consecutivos", icon: "Flame", rarity: "epic", maxProgress: 30, xpReward: 300, coinsReward: 150 },
  { id: "century_streak", name: "Centurião", description: "Streak de 100 dias", icon: "Flame", rarity: "legendary", maxProgress: 100, xpReward: 1000, coinsReward: 500 },
  { id: "focus_5_sessions", name: "Foco de Aço", description: "Complete 5 sessões de foco", icon: "Timer", rarity: "rare", maxProgress: 5, xpReward: 75, coinsReward: 35 },
  { id: "focus_master", name: "Mestre do Foco", description: "Complete 50 sessões de foco", icon: "Timer", rarity: "epic", maxProgress: 50, xpReward: 250, coinsReward: 120 },
  { id: "goal_master", name: "Mestre das Metas", description: "Complete 5 metas", icon: "Target", rarity: "epic", maxProgress: 5, xpReward: 250, coinsReward: 120 },
  { id: "level_10", name: "Prodígio", description: "Alcance o nível 10", icon: "Star", rarity: "rare", maxProgress: 10, xpReward: 100, coinsReward: 50 },
  { id: "level_25", name: "Veterano", description: "Alcance o nível 25", icon: "Star", rarity: "legendary", maxProgress: 25, xpReward: 500, coinsReward: 250 },
  { id: "discipline_95", name: "Disciplina Divina", description: "Score de disciplina 95+", icon: "Zap", rarity: "legendary", maxProgress: 95, xpReward: 500, coinsReward: 250 },
  { id: "first_income", name: "Primeiro Salário", description: "Registre sua primeira receita", icon: "Wallet", rarity: "common", maxProgress: 1, xpReward: 25, coinsReward: 10 },
  { id: "saver_1000", name: "Pé de Meia", description: "Acumule R$ 1.000 em saldo positivo", icon: "Wallet", rarity: "epic", maxProgress: 1000, xpReward: 200, coinsReward: 100 },
  { id: "multitask_5", name: "Multitarefa", description: "Complete 5 tarefas em um dia", icon: "CheckSquare", rarity: "rare", maxProgress: 5, xpReward: 75, coinsReward: 35 },
  { id: "xp_1000", name: "Acumulador", description: "Acumule 1.000 XP no total", icon: "Zap", rarity: "common", maxProgress: 1000, xpReward: 50, coinsReward: 25 },
  { id: "xp_10000", name: "Lenda Viva", description: "Acumule 10.000 XP no total", icon: "Trophy", rarity: "legendary", maxProgress: 10000, xpReward: 500, coinsReward: 250 },
  { id: "coins_500", name: "Rico em Moedas", description: "Acumule 500 moedas", icon: "Coins", rarity: "rare", maxProgress: 500, xpReward: 75, coinsReward: 0 },
];

export interface UserAchievement {
  id: AchievementId;
  progress: number;
  unlocked: boolean;
  unlockedAt?: string;
  rewardClaimed: boolean;
}

interface AchievementsState {
  // Per-user achievements: userId -> achievement progress
  userAchievements: Record<string, UserAchievement[]>;

  // Newly unlocked queue for toast notifications
  newlyUnlocked: AchievementId[];
  clearNewlyUnlocked: () => void;

  // Initialize achievements for a user (call on login)
  initUser: (userId: string) => void;

  // Update progress for a specific achievement
  updateProgress: (userId: string, achievementId: AchievementId, progress: number) => void;

  // Check all achievements against current stats
  checkAll: (userId: string, stats: {
    habitsCompleted: number;
    tasksCompleted: number;
    tasksCompletedToday: number;
    streak: number;
    longestStreak: number;
    focusSessions: number;
    goalsCompleted: number;
    level: number;
    disciplineScore: number;
    totalXp: number;
    totalCoins: number;
    hasIncome: boolean;
    balance: number;
  }) => { xpEarned: number; coinsEarned: number };

  getUserAchievements: (userId: string) => UserAchievement[];
  reset: () => void;
}

function getInitialAchievements(): UserAchievement[] {
  return ACHIEVEMENTS.map((a) => ({
    id: a.id,
    progress: 0,
    unlocked: false,
    rewardClaimed: false,
  }));
}

export const useAchievementsStore = create<AchievementsState>()(
  persist(
    (set, get) => ({
      userAchievements: {},
      newlyUnlocked: [],

      clearNewlyUnlocked: () => set({ newlyUnlocked: [] }),

      initUser: (userId) => {
        const state = get();
        if (!state.userAchievements[userId]) {
          set({
            userAchievements: {
              ...state.userAchievements,
              [userId]: getInitialAchievements(),
            },
          });
        }
      },

      updateProgress: (userId, achievementId, progress) =>
        set((state) => {
          const userAchs = state.userAchievements[userId] || getInitialAchievements();
          return {
            userAchievements: {
              ...state.userAchievements,
              [userId]: userAchs.map((a) =>
                a.id === achievementId && !a.unlocked
                  ? { ...a, progress: Math.max(a.progress, progress) }
                  : a
              ),
            },
          };
        }),

      checkAll: (userId, stats) => {
        const state = get();
        const userAchs = [...(state.userAchievements[userId] || getInitialAchievements())];
        const newlyUnlocked: AchievementId[] = [];
        let xpEarned = 0;
        let coinsEarned = 0;

        const progressMap: Record<AchievementId, number> = {
          first_habit: stats.habitsCompleted,
          task_hunter_10: stats.tasksCompleted,
          task_hunter_50: stats.tasksCompleted,
          week_streak: stats.longestStreak,
          month_streak: stats.longestStreak,
          century_streak: stats.longestStreak,
          focus_5_sessions: stats.focusSessions,
          focus_master: stats.focusSessions,
          goal_master: stats.goalsCompleted,
          level_10: stats.level,
          level_25: stats.level,
          discipline_95: stats.disciplineScore,
          first_income: stats.hasIncome ? 1 : 0,
          saver_1000: stats.balance,
          multitask_5: stats.tasksCompletedToday,
          xp_1000: stats.totalXp,
          xp_10000: stats.totalXp,
          coins_500: stats.totalCoins,
        };

        const updated = userAchs.map((ach) => {
          const def = ACHIEVEMENTS.find((a) => a.id === ach.id);
          if (!def || ach.unlocked) return ach;

          const newProgress = progressMap[ach.id] ?? ach.progress;
          const shouldUnlock = newProgress >= def.maxProgress;

          if (shouldUnlock) {
            newlyUnlocked.push(ach.id);
            xpEarned += def.xpReward;
            coinsEarned += def.coinsReward;
            return {
              ...ach,
              progress: def.maxProgress,
              unlocked: true,
              unlockedAt: new Date().toISOString().split("T")[0],
              rewardClaimed: true,
            };
          }

          return { ...ach, progress: Math.max(ach.progress, newProgress) };
        });

        set({
          userAchievements: {
            ...state.userAchievements,
            [userId]: updated,
          },
          newlyUnlocked: [...state.newlyUnlocked, ...newlyUnlocked],
        });

        return { xpEarned, coinsEarned };
      },

      getUserAchievements: (userId) => {
        return get().userAchievements[userId] || getInitialAchievements();
      },

      reset: () => set({ userAchievements: {}, newlyUnlocked: [] }),
    }),
    {
      name: "cavefy-achievements",
    }
  )
);
