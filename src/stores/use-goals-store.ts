import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface GoalTask {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  timeframe: "SHORT" | "MEDIUM" | "LONG";
  targetDate?: string;
  xpReward: number;
  tasks: GoalTask[];
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

interface GoalsState {
  goals: Goal[];
  addGoal: (goal: Omit<Goal, "id" | "completed" | "completedAt" | "createdAt">) => void;
  removeGoal: (id: string) => void;
  toggleGoalTask: (goalId: string, taskId: string) => void;
  addGoalTask: (goalId: string, title: string) => void;
  removeGoalTask: (goalId: string, taskId: string) => void;
  completeGoal: (id: string) => void;
  getGoalsByUser: (userId: string) => Goal[];
  reset: () => void;
}

export const useGoalsStore = create<GoalsState>()(
  persist(
    (set, get) => ({
      goals: [],

      addGoal: (goal) =>
        set((state) => ({
          goals: [
            ...state.goals,
            {
              ...goal,
              id: `goal-${Date.now()}`,
              completed: false,
              createdAt: new Date().toISOString(),
            },
          ],
        })),

      removeGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((g) => g.id !== id),
        })),

      toggleGoalTask: (goalId, taskId) =>
        set((state) => ({
          goals: state.goals.map((g) => {
            if (g.id !== goalId) return g;
            const tasks = g.tasks.map((t) =>
              t.id === taskId ? { ...t, done: !t.done } : t
            );
            const allDone = tasks.length > 0 && tasks.every((t) => t.done);
            return {
              ...g,
              tasks,
              completed: allDone,
              completedAt: allDone ? new Date().toISOString() : undefined,
            };
          }),
        })),

      addGoalTask: (goalId, title) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  tasks: [
                    ...g.tasks,
                    { id: `gt-${Date.now()}`, title, done: false },
                  ],
                }
              : g
          ),
        })),

      removeGoalTask: (goalId, taskId) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === goalId
              ? { ...g, tasks: g.tasks.filter((t) => t.id !== taskId) }
              : g
          ),
        })),

      completeGoal: (id) =>
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id
              ? { ...g, completed: true, completedAt: new Date().toISOString() }
              : g
          ),
        })),

      getGoalsByUser: (userId) => {
        return get().goals.filter((g) => g.userId === userId);
      },

      reset: () => set({ goals: [] }),
    }),
    {
      name: "cavefy-goals",
    }
  )
);
