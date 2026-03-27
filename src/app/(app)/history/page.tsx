"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Flame,
  CheckSquare,
  Repeat,
  Timer,
  Trophy,
  TrendingUp,
  Zap,
  AlertTriangle,
  Star,
} from "lucide-react";

type ActivityType =
  | "HABIT_COMPLETED"
  | "TASK_COMPLETED"
  | "FOCUS_COMPLETED"
  | "ACHIEVEMENT_UNLOCKED"
  | "LEVEL_UP"
  | "STREAK_MILESTONE"
  | "PENALTY_APPLIED";

interface ActivityEntry {
  id: string;
  type: ActivityType;
  description: string;
  xpChange: number;
  coinChange: number;
  timestamp: string;
  date: string;
}

const activityConfig: Record<ActivityType, { icon: React.ElementType; color: string }> = {
  HABIT_COMPLETED: { icon: Repeat, color: "text-cave-neon" },
  TASK_COMPLETED: { icon: CheckSquare, color: "text-cave-cyan" },
  FOCUS_COMPLETED: { icon: Timer, color: "text-cave-purple" },
  ACHIEVEMENT_UNLOCKED: { icon: Trophy, color: "text-cave-yellow" },
  LEVEL_UP: { icon: Star, color: "text-cave-yellow" },
  STREAK_MILESTONE: { icon: Flame, color: "text-cave-orange" },
  PENALTY_APPLIED: { icon: AlertTriangle, color: "text-cave-red" },
};

const mockHistory: ActivityEntry[] = [
  { id: "1", type: "HABIT_COMPLETED", description: "Completou 'Leitura (30 min)'", xpChange: 15, coinChange: 8, timestamp: "10:30", date: "Hoje" },
  { id: "2", type: "TASK_COMPLETED", description: "Completou 'Enviar e-mail para equipe'", xpChange: 20, coinChange: 10, timestamp: "09:45", date: "Hoje" },
  { id: "3", type: "FOCUS_COMPLETED", description: "Sessão Pomodoro — 25min", xpChange: 30, coinChange: 12, timestamp: "09:15", date: "Hoje" },
  { id: "4", type: "STREAK_MILESTONE", description: "Alcançou 7 dias de streak!", xpChange: 50, coinChange: 25, timestamp: "00:00", date: "Hoje" },
  { id: "5", type: "ACHIEVEMENT_UNLOCKED", description: "Desbloqueou 'Semana de Fogo'", xpChange: 100, coinChange: 50, timestamp: "00:00", date: "Hoje" },
  { id: "6", type: "HABIT_COMPLETED", description: "Completou 'Meditação'", xpChange: 15, coinChange: 8, timestamp: "22:00", date: "Ontem" },
  { id: "7", type: "HABIT_COMPLETED", description: "Completou 'Treino na academia'", xpChange: 37, coinChange: 22, timestamp: "18:30", date: "Ontem" },
  { id: "8", type: "TASK_COMPLETED", description: "Completou 'Revisar PRs pendentes'", xpChange: 25, coinChange: 15, timestamp: "16:00", date: "Ontem" },
  { id: "9", type: "FOCUS_COMPLETED", description: "Deep Work — 50min", xpChange: 55, coinChange: 25, timestamp: "14:00", date: "Ontem" },
  { id: "10", type: "PENALTY_APPLIED", description: "Hábito perdido: 'Alimentação saudável'", xpChange: 0, coinChange: -10, timestamp: "23:59", date: "25 Mar" },
  { id: "11", type: "LEVEL_UP", description: "Alcançou Nível 4!", xpChange: 0, coinChange: 50, timestamp: "15:00", date: "24 Mar" },
  { id: "12", type: "HABIT_COMPLETED", description: "Completou todos os hábitos do dia", xpChange: 85, coinChange: 41, timestamp: "21:00", date: "24 Mar" },
];

export default function HistoryPage() {
  // Group by date
  const grouped = mockHistory.reduce<Record<string, ActivityEntry[]>>((acc, entry) => {
    if (!acc[entry.date]) acc[entry.date] = [];
    acc[entry.date].push(entry);
    return acc;
  }, {});

  const totalXp = mockHistory.reduce((acc, e) => acc + e.xpChange, 0);
  const totalCoins = mockHistory.reduce((acc, e) => acc + e.coinChange, 0);

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-cave-text">Histórico</h1>
        <p className="text-sm text-cave-text-secondary mt-0.5">Sua linha do tempo de evolução</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="cave-card p-3 text-center">
          <Zap className="w-4 h-4 text-cave-neon mx-auto mb-1" />
          <p className="text-lg font-bold text-cave-text">{totalXp}</p>
          <p className="text-[10px] text-cave-text-tertiary">XP total (período)</p>
        </div>
        <div className="cave-card p-3 text-center">
          <TrendingUp className="w-4 h-4 text-cave-yellow mx-auto mb-1" />
          <p className="text-lg font-bold text-cave-text">{totalCoins}</p>
          <p className="text-[10px] text-cave-text-tertiary">Moedas (período)</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-6">
        {Object.entries(grouped).map(([date, entries]) => (
          <div key={date}>
            <h3 className="text-xs font-bold text-cave-text-secondary uppercase tracking-wider mb-3">{date}</h3>
            <div className="relative pl-6 space-y-3">
              {/* Timeline line */}
              <div className="absolute left-[9px] top-2 bottom-2 w-px bg-cave-border" />

              {entries.map((entry, i) => {
                const config = activityConfig[entry.type];
                const Icon = config.icon;

                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="relative flex items-start gap-3"
                  >
                    {/* Dot */}
                    <div className={cn(
                      "absolute -left-6 w-[18px] h-[18px] rounded-full flex items-center justify-center bg-cave-bg-secondary border border-cave-border"
                    )}>
                      <Icon className={cn("w-2.5 h-2.5", config.color)} />
                    </div>

                    <div className="flex-1 flex items-center justify-between p-3 rounded-xl bg-cave-bg-tertiary/50 border border-cave-border">
                      <div>
                        <p className="text-xs font-medium text-cave-text">{entry.description}</p>
                        <p className="text-[10px] text-cave-text-tertiary mt-0.5">{entry.timestamp}</p>
                      </div>
                      <div className="text-right">
                        {entry.xpChange !== 0 && (
                          <p className={cn("text-[10px] font-bold", entry.xpChange > 0 ? "text-cave-neon" : "text-cave-red")}>
                            {entry.xpChange > 0 ? "+" : ""}{entry.xpChange} XP
                          </p>
                        )}
                        {entry.coinChange !== 0 && (
                          <p className={cn("text-[10px] font-medium", entry.coinChange > 0 ? "text-cave-yellow" : "text-cave-red")}>
                            {entry.coinChange > 0 ? "+" : ""}{entry.coinChange} 🪙
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
