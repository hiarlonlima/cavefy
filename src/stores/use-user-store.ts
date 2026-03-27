import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserState {
  // Auth
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;

  // Profile
  id: string;
  name: string;
  email: string;
  image: string | null;

  // Gamification
  xp: number;
  coins: number;
  level: number;
  streak: number;
  longestStreak: number;
  disciplineScore: number;

  // Actions
  addXp: (amount: number) => void;
  addCoins: (amount: number) => void;
  removeCoins: (amount: number) => void;
  setStreak: (streak: number) => void;
  setUser: (user: Partial<UserState>) => void;
  login: (user: { id: string; name: string; email: string; hasCompletedOnboarding?: boolean }) => void;
  logout: () => void;
  completeOnboarding: () => void;
  reset: () => void;
}

const initialState = {
  isAuthenticated: false,
  hasCompletedOnboarding: false,
  id: "",
  name: "",
  email: "",
  image: null,
  xp: 0,
  coins: 0,
  level: 1,
  streak: 0,
  longestStreak: 0,
  disciplineScore: 0,
};

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      ...initialState,

      addXp: (amount) =>
        set((state) => ({ xp: state.xp + amount })),

      addCoins: (amount) =>
        set((state) => ({ coins: state.coins + amount })),

      removeCoins: (amount) =>
        set((state) => ({ coins: Math.max(0, state.coins - amount) })),

      setStreak: (streak) =>
        set((state) => ({
          streak,
          longestStreak: Math.max(state.longestStreak, streak),
        })),

      setUser: (user) => set((state) => ({ ...state, ...user })),

      login: (user) =>
        set({
          isAuthenticated: true,
          id: user.id,
          name: user.name,
          email: user.email,
          hasCompletedOnboarding: user.hasCompletedOnboarding ?? false,
        }),

      logout: () =>
        set({
          isAuthenticated: false,
          id: "",
          name: "",
          email: "",
          image: null,
        }),

      completeOnboarding: () => set({ hasCompletedOnboarding: true }),

      reset: () => set({ ...initialState }),
    }),
    {
      name: "cavefy-user",
    }
  )
);
