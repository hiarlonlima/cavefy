import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface UserStats {
  userId: string;
  name: string;
  xp: number;
  level: number;
  streak: number;
  longestStreak: number;
  disciplineScore: number;
  lastUpdated: string;
}

interface RankingState {
  userStats: UserStats[];
  syncUserStats: (stats: UserStats) => void;
  getUserRank: (userId: string) => number;
  getRanking: () => UserStats[];
  reset: () => void;
}

export const useRankingStore = create<RankingState>()(
  persist(
    (set, get) => ({
      userStats: [],

      syncUserStats: (stats) =>
        set((state) => {
          const existing = state.userStats.findIndex(
            (u) => u.userId === stats.userId
          );
          if (existing >= 0) {
            const updated = [...state.userStats];
            updated[existing] = { ...stats, lastUpdated: new Date().toISOString() };
            return { userStats: updated };
          }
          return {
            userStats: [
              ...state.userStats,
              { ...stats, lastUpdated: new Date().toISOString() },
            ],
          };
        }),

      getUserRank: (userId) => {
        const sorted = [...get().userStats].sort((a, b) => b.xp - a.xp);
        const idx = sorted.findIndex((u) => u.userId === userId);
        return idx >= 0 ? idx + 1 : -1;
      },

      getRanking: () => {
        return [...get().userStats].sort((a, b) => b.xp - a.xp);
      },

      reset: () => set({ userStats: [] }),
    }),
    {
      name: "cavefy-ranking",
    }
  )
);
