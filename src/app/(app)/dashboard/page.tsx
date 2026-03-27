"use client";

import { Zap, Coins, Trophy, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { XpBar } from "@/components/ui/xp-bar";
import { DailyHabitsPreview } from "@/components/dashboard/daily-habits-preview";
import { TasksPreview } from "@/components/dashboard/tasks-preview";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { StreakCard } from "@/components/dashboard/streak-card";
import { useUserStore } from "@/stores/use-user-store";
import { formatNumber } from "@/lib/utils";

export default function DashboardPage() {
  const user = useUserStore();

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl lg:text-2xl font-bold text-cave-text">
          Olá, <span className="text-cave-neon">{user.name || "Jogador"}</span>
        </h1>
        <p className="text-sm text-cave-text-secondary mt-0.5">
          {user.streak > 0
            ? "Vamos dominar mais um dia. Sua consistência é sua arma."
            : "Comece sua jornada. Complete seu primeiro hábito hoje!"}
        </p>
      </div>

      {/* XP Bar */}
      <XpBar totalXp={user.xp} />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="XP Total"
          value={formatNumber(user.xp)}
          icon={Zap}
          color="green"
        />
        <StatCard
          label="Moedas"
          value={formatNumber(user.coins)}
          icon={Coins}
          color="yellow"
        />
        <StatCard
          label="Nível"
          value={user.level.toString()}
          icon={Trophy}
          color="purple"
        />
        <StatCard
          label="Disciplina"
          value={`${user.disciplineScore}%`}
          icon={TrendingUp}
          color="cyan"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DailyHabitsPreview />
        <TasksPreview />
      </div>

      {/* Secondary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <WeeklyChart />
        <StreakCard streak={user.streak} longestStreak={user.longestStreak} />
      </div>
    </div>
  );
}
