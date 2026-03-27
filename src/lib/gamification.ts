import { difficultyMultiplier, streakBonus } from "./utils";

export type RewardResult = {
  xp: number;
  coins: number;
  bonusXp: number;
  bonusCoins: number;
  streakMultiplier: number;
  totalXp: number;
  totalCoins: number;
};

// Calculate rewards for completing a habit
export function calculateHabitReward(params: {
  baseXp: number;
  baseCoins: number;
  difficulty: number;
  currentStreak: number;
}): RewardResult {
  const { baseXp, baseCoins, difficulty, currentStreak } = params;
  const diffMult = difficultyMultiplier(difficulty);
  const streakMult = streakBonus(currentStreak + 1);

  const xp = Math.round(baseXp * diffMult);
  const coins = Math.round(baseCoins * diffMult);
  const bonusXp = Math.round(xp * (streakMult - 1));
  const bonusCoins = Math.round(coins * (streakMult - 1));

  return {
    xp,
    coins,
    bonusXp,
    bonusCoins,
    streakMultiplier: streakMult,
    totalXp: xp + bonusXp,
    totalCoins: coins + bonusCoins,
  };
}

// Calculate rewards for completing a task
export function calculateTaskReward(params: {
  baseXp: number;
  baseCoins: number;
  difficulty: number;
  isOverdue: boolean;
}): RewardResult {
  const { baseXp, baseCoins, difficulty, isOverdue } = params;
  const diffMult = difficultyMultiplier(difficulty);
  // Overdue tasks give 50% less reward (discourages procrastination)
  const overduePenalty = isOverdue ? 0.5 : 1;

  const xp = Math.round(baseXp * diffMult * overduePenalty);
  const coins = Math.round(baseCoins * diffMult * overduePenalty);

  return {
    xp,
    coins,
    bonusXp: 0,
    bonusCoins: 0,
    streakMultiplier: 1,
    totalXp: xp,
    totalCoins: coins,
  };
}

// Calculate focus session rewards
export function calculateFocusReward(params: {
  plannedMinutes: number;
  actualMinutes: number;
}): RewardResult {
  const { plannedMinutes, actualMinutes } = params;
  const completionRate = Math.min(actualMinutes / plannedMinutes, 1);

  // Base: 1 XP per minute, 0.5 coins per minute
  const xp = Math.round(actualMinutes * 1 * completionRate);
  const coins = Math.round(actualMinutes * 0.5);

  // Bonus for completing full session
  const bonusXp = completionRate >= 1 ? Math.round(plannedMinutes * 0.3) : 0;
  const bonusCoins = completionRate >= 1 ? Math.round(plannedMinutes * 0.15) : 0;

  return {
    xp,
    coins,
    bonusXp,
    bonusCoins,
    streakMultiplier: 1,
    totalXp: xp + bonusXp,
    totalCoins: coins + bonusCoins,
  };
}

// Anti-cheat: maximum rewards per day
export const DAILY_LIMITS = {
  maxHabitCompletions: 20,
  maxTaskCompletions: 50,
  maxFocusMinutes: 480, // 8 hours
  maxXpPerDay: 2000,
  maxCoinsPerDay: 1000,
} as const;

// Check if a reward would exceed daily limits
export function checkDailyLimit(
  currentDailyTotal: number,
  reward: number,
  limit: number
): number {
  const remaining = Math.max(limit - currentDailyTotal, 0);
  return Math.min(reward, remaining);
}
