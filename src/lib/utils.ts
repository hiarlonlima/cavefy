import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// XP required for each level (exponential curve)
export function xpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1));
}

// Calculate level from total XP
export function levelFromXp(totalXp: number): { level: number; currentXp: number; requiredXp: number; progress: number } {
  let level = 1;
  let xpRemaining = totalXp;

  while (xpRemaining >= xpForLevel(level)) {
    xpRemaining -= xpForLevel(level);
    level++;
  }

  const requiredXp = xpForLevel(level);
  return {
    level,
    currentXp: xpRemaining,
    requiredXp,
    progress: (xpRemaining / requiredXp) * 100,
  };
}

// Format number with K/M suffix
export function formatNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

// Difficulty multiplier for XP/coins
export function difficultyMultiplier(difficulty: number): number {
  const multipliers: Record<number, number> = { 1: 0.5, 2: 1, 3: 1.5, 4: 2, 5: 3 };
  return multipliers[difficulty] ?? 1;
}

// Streak bonus (extra XP for maintaining streaks)
export function streakBonus(streak: number): number {
  if (streak >= 100) return 3.0;
  if (streak >= 50) return 2.5;
  if (streak >= 30) return 2.0;
  if (streak >= 14) return 1.5;
  if (streak >= 7) return 1.25;
  if (streak >= 3) return 1.1;
  return 1.0;
}

// Inactivity penalty (progressive)
export function inactivityPenalty(daysInactive: number): { coinLoss: number; xpLoss: number } {
  if (daysInactive <= 1) return { coinLoss: 0, xpLoss: 0 };
  if (daysInactive <= 3) return { coinLoss: 10 * daysInactive, xpLoss: 0 };
  if (daysInactive <= 7) return { coinLoss: 25 * daysInactive, xpLoss: 5 * daysInactive };
  return { coinLoss: 50 * daysInactive, xpLoss: 15 * daysInactive };
}

// Discipline score calculation (weighted average of recent activity)
export function calculateDisciplineScore(params: {
  habitsCompletionRate: number; // 0-1
  tasksCompletionRate: number; // 0-1
  streakDays: number;
  focusMinutesToday: number;
  daysActive: number;
}): number {
  const { habitsCompletionRate, tasksCompletionRate, streakDays, focusMinutesToday, daysActive } = params;

  const habitWeight = 0.35;
  const taskWeight = 0.25;
  const streakWeight = 0.20;
  const focusWeight = 0.10;
  const consistencyWeight = 0.10;

  const habitScore = habitsCompletionRate * 100;
  const taskScore = tasksCompletionRate * 100;
  const streakScore = Math.min(streakDays / 30, 1) * 100;
  const focusScore = Math.min(focusMinutesToday / 120, 1) * 100;
  const consistencyScore = Math.min(daysActive / 30, 1) * 100;

  return Math.round(
    habitScore * habitWeight +
    taskScore * taskWeight +
    streakScore * streakWeight +
    focusScore * focusWeight +
    consistencyScore * consistencyWeight
  );
}
