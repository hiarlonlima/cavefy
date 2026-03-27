"use client";

import { useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatNumber, levelFromXp } from "@/lib/utils";
import {
  Trophy,
  Crown,
  Medal,
  Star,
  Flame,
  Users,
} from "lucide-react";
import { useUserStore } from "@/stores/use-user-store";
import { useRankingStore, type UserStats } from "@/stores/use-ranking-store";

const podiumColors = [
  "from-cave-yellow/20 to-cave-yellow/5 border-cave-yellow/30",
  "from-cave-text-secondary/20 to-cave-text-secondary/5 border-cave-text-secondary/30",
  "from-cave-orange/20 to-cave-orange/5 border-cave-orange/30",
];

const podiumIcons = [Crown, Medal, Medal];

export default function RankingPage() {
  const userId = useUserStore((s) => s.id);
  const userName = useUserStore((s) => s.name);
  const userXp = useUserStore((s) => s.xp);
  const userLevel = useUserStore((s) => s.level);
  const userStreak = useUserStore((s) => s.streak);
  const userLongestStreak = useUserStore((s) => s.longestStreak);
  const userDiscipline = useUserStore((s) => s.disciplineScore);

  const syncUserStats = useRankingStore((s) => s.syncUserStats);
  const userStats = useRankingStore((s) => s.userStats);
  const ranking = useMemo(() => [...userStats].sort((a, b) => b.xp - a.xp), [userStats]);

  // Sync current user stats to ranking store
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

  const myRank = ranking.findIndex((u) => u.userId === userId) + 1;
  const top3 = ranking.slice(0, 3);
  const rest = ranking.slice(3);

  if (ranking.length === 0) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="text-center">
          <h1 className="text-xl font-bold text-cave-text">Ranking Global</h1>
          <p className="text-sm text-cave-text-secondary mt-0.5">
            Competição entre usuários reais
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="cave-card p-8 text-center"
        >
          <Users className="w-12 h-12 text-cave-text-tertiary mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-cave-text">
            Nenhum usuário no ranking ainda
          </h3>
          <p className="text-xs text-cave-text-tertiary mt-1">
            Complete hábitos, tarefas e sessões de foco para acumular XP e
            aparecer no ranking.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="text-center">
        <h1 className="text-xl font-bold text-cave-text">Ranking Global</h1>
        <p className="text-sm text-cave-text-secondary mt-0.5">
          {ranking.length} usuário{ranking.length !== 1 ? "s" : ""} · Sua
          posição:{" "}
          <span className="text-cave-neon font-bold">#{myRank}</span>
        </p>
      </div>

      {/* Podium - only if 3+ users */}
      {top3.length >= 3 && (
        <div className="flex items-end justify-center gap-3 py-4">
          {[1, 0, 2].map((idx) => {
            const user = top3[idx];
            if (!user) return null;
            const Icon = podiumIcons[idx];
            const isFirst = idx === 0;
            const isMe = user.userId === userId;

            return (
              <motion.div
                key={user.userId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.15 }}
                className={cn(
                  "flex flex-col items-center p-4 rounded-2xl border bg-gradient-to-b",
                  podiumColors[idx],
                  isFirst ? "w-28 pb-6" : "w-24",
                  isMe && "ring-2 ring-cave-neon/40"
                )}
              >
                <Icon
                  className={cn(
                    "w-6 h-6 mb-2",
                    idx === 0
                      ? "text-cave-yellow"
                      : idx === 1
                      ? "text-cave-text-secondary"
                      : "text-cave-orange"
                  )}
                />

                <div
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold border-2",
                    idx === 0
                      ? "bg-cave-yellow/20 border-cave-yellow/40 text-cave-yellow"
                      : idx === 1
                      ? "bg-cave-text-secondary/20 border-cave-text-secondary/40 text-cave-text-secondary"
                      : "bg-cave-orange/20 border-cave-orange/40 text-cave-orange"
                  )}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>

                <p className="text-xs font-semibold text-cave-text mt-2 truncate w-full text-center">
                  {isMe ? `${user.name} (Você)` : user.name}
                </p>
                <p className="text-[10px] text-cave-text-tertiary">
                  Nível {user.level}
                </p>
                <p
                  className={cn(
                    "text-sm font-bold mt-1",
                    idx === 0 ? "text-cave-yellow" : "text-cave-text"
                  )}
                >
                  {formatNumber(user.xp)} XP
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Flame className="w-3 h-3 text-cave-orange" />
                  <span className="text-[10px] text-cave-text-secondary">
                    {user.streak}d
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Simple list if < 3 users */}
      {top3.length < 3 && (
        <div className="space-y-2">
          {ranking.map((user, i) => (
            <RankRow
              key={user.userId}
              user={user}
              rank={i + 1}
              isMe={user.userId === userId}
              delay={i * 0.05}
            />
          ))}
        </div>
      )}

      {/* Ranking list (#4+) */}
      {rest.length > 0 && (
        <div className="space-y-2">
          {rest.map((user, i) => (
            <RankRow
              key={user.userId}
              user={user}
              rank={i + 4}
              isMe={user.userId === userId}
              delay={i * 0.03}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RankRow({
  user,
  rank,
  isMe,
  delay,
}: {
  user: UserStats;
  rank: number;
  isMe: boolean;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl border transition-all",
        isMe
          ? "bg-cave-neon/8 border-cave-neon/20 glow-green"
          : "bg-cave-card border-cave-border hover:border-cave-border-active"
      )}
    >
      <span
        className={cn(
          "w-8 text-center text-sm font-bold",
          isMe ? "text-cave-neon" : rank <= 3 ? "text-cave-yellow" : "text-cave-text-tertiary"
        )}
      >
        #{rank}
      </span>

      <div
        className={cn(
          "w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold",
          isMe
            ? "bg-cave-neon/20 text-cave-neon border border-cave-neon/30"
            : "bg-cave-bg-tertiary text-cave-text-secondary"
        )}
      >
        {user.name.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p
            className={cn(
              "text-sm font-semibold truncate",
              isMe ? "text-cave-neon" : "text-cave-text"
            )}
          >
            {user.name}
          </p>
          {isMe && (
            <span className="text-[8px] px-1.5 py-0.5 rounded bg-cave-neon/15 text-cave-neon font-bold">
              VOCÊ
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="text-[10px] text-cave-text-tertiary flex items-center gap-0.5">
            <Star className="w-3 h-3 text-cave-yellow fill-cave-yellow" />{" "}
            Lv.{user.level}
          </span>
          <span className="text-[10px] text-cave-text-tertiary flex items-center gap-0.5">
            <Flame className="w-3 h-3 text-cave-orange" /> {user.streak}d
          </span>
        </div>
      </div>

      <div className="text-right">
        <p className="text-sm font-bold text-cave-text">
          {formatNumber(user.xp)}
        </p>
        <span className="text-[10px] text-cave-text-tertiary">XP</span>
      </div>
    </motion.div>
  );
}
