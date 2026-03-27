import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Habit {
  id: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  frequency: "DAILY" | "WEEKLY" | "CUSTOM";
  category: string;
  targetCount: number;
  difficulty: number;
  xpReward: number;
  coinReward: number;
  currentStreak: number;
  longestStreak: number;
  completedToday: boolean;
  todayCount: number;
  isArchived: boolean;
}

interface HabitsState {
  habits: Habit[];
  addHabit: (habit: Habit) => void;
  toggleHabit: (id: string) => void;
  removeHabit: (id: string) => void;
  setHabits: (habits: Habit[]) => void;
  reset: () => void;
}

export const useHabitsStore = create<HabitsState>()(
  persist(
    (set) => ({
      habits: [],

      addHabit: (habit) =>
        set((state) => ({ habits: [...state.habits, habit] })),

      toggleHabit: (id) =>
        set((state) => ({
          habits: state.habits.map((h) =>
            h.id === id
              ? {
                  ...h,
                  completedToday: !h.completedToday,
                  todayCount: h.completedToday ? 0 : 1,
                  currentStreak: h.completedToday
                    ? Math.max(0, h.currentStreak - 1)
                    : h.currentStreak + 1,
                  longestStreak: h.completedToday
                    ? h.longestStreak
                    : Math.max(h.longestStreak, h.currentStreak + 1),
                }
              : h
          ),
        })),

      removeHabit: (id) =>
        set((state) => ({ habits: state.habits.filter((h) => h.id !== id) })),

      setHabits: (habits) => set({ habits }),

      reset: () => set({ habits: [] }),
    }),
    {
      name: "cavefy-habits",
    }
  )
);
