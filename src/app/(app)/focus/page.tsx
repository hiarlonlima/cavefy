"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { calculateFocusReward } from "@/lib/gamification";
import { Play, Pause, RotateCcw, Coffee, Zap, Timer, Brain } from "lucide-react";

type SessionType = "pomodoro" | "deep_work" | "short_break" | "long_break";

const sessionConfig: Record<SessionType, { label: string; minutes: number; color: string; icon: React.ElementType }> = {
  pomodoro: { label: "Pomodoro", minutes: 25, color: "cave-neon", icon: Timer },
  deep_work: { label: "Deep Work", minutes: 50, color: "cave-purple", icon: Brain },
  short_break: { label: "Pausa Curta", minutes: 5, color: "cave-cyan", icon: Coffee },
  long_break: { label: "Pausa Longa", minutes: 15, color: "cave-cyan", icon: Coffee },
};

interface CompletedSession {
  id: string;
  type: SessionType;
  duration: number;
  completedAt: string;
  xpEarned: number;
}

export default function FocusPage() {
  const [sessionType, setSessionType] = useState<SessionType>("pomodoro");
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState<CompletedSession[]>([]);
  const [pomodoroCount, setPomodoroCount] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const config = sessionConfig[sessionType];
  const totalSeconds = config.minutes * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const resetTimer = useCallback((type: SessionType) => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSessionType(type);
    setTimeLeft(sessionConfig[type].minutes * 60);
  }, []);

  const completeSession = useCallback(() => {
    const reward = calculateFocusReward({
      plannedMinutes: config.minutes,
      actualMinutes: config.minutes,
    });

    setSessions((prev) => [
      {
        id: `fs-${Date.now()}`,
        type: sessionType,
        duration: config.minutes,
        completedAt: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        xpEarned: reward.totalXp,
      },
      ...prev,
    ]);

    if (sessionType === "pomodoro" || sessionType === "deep_work") {
      const newCount = pomodoroCount + 1;
      setPomodoroCount(newCount);
      // Auto-suggest break
      if (newCount % 4 === 0) {
        resetTimer("long_break");
      } else {
        resetTimer("short_break");
      }
    } else {
      resetTimer("pomodoro");
    }
  }, [sessionType, config.minutes, pomodoroCount, resetTimer]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsRunning(false);
      completeSession();
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, timeLeft, completeSession]);

  const toggleTimer = () => setIsRunning(!isRunning);

  const todayMinutes = sessions
    .filter((s) => s.type === "pomodoro" || s.type === "deep_work")
    .reduce((acc, s) => acc + s.duration, 0);

  const todayXp = sessions.reduce((acc, s) => acc + s.xpEarned, 0);

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <div className="text-center">
        <h1 className="text-xl font-bold text-cave-text">Modo Foco</h1>
        <p className="text-sm text-cave-text-secondary mt-0.5">Concentre-se. Evolua. Repita.</p>
      </div>

      {/* Session Type Selector */}
      <div className="flex gap-2 justify-center">
        {(Object.entries(sessionConfig) as [SessionType, typeof sessionConfig[SessionType]][]).map(([key, cfg]) => (
          <button
            key={key}
            onClick={() => !isRunning && resetTimer(key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
              sessionType === key
                ? `bg-${cfg.color}/10 border-${cfg.color}/20 text-${cfg.color}`
                : "bg-cave-bg-tertiary border-cave-border text-cave-text-tertiary",
              isRunning && sessionType !== key && "opacity-40 cursor-not-allowed"
            )}
            disabled={isRunning && sessionType !== key}
          >
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Timer */}
      <div className="flex flex-col items-center py-8">
        <div className="relative w-64 h-64">
          {/* Background circle */}
          <svg className="w-full h-full -rotate-90" viewBox="0 0 256 256">
            <circle cx="128" cy="128" r="116" fill="none" strokeWidth="4" className="stroke-cave-bg-tertiary" />
            <motion.circle
              cx="128" cy="128" r="116" fill="none" strokeWidth="4"
              strokeLinecap="round"
              className="stroke-cave-neon"
              style={{ filter: "drop-shadow(0 0 6px rgba(0,255,136,0.5))" }}
              strokeDasharray={729.1}
              animate={{ strokeDashoffset: 729.1 - (729.1 * progress) / 100 }}
              transition={{ duration: 0.5, ease: "linear" }}
            />
          </svg>

          {/* Time display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-mono font-bold text-cave-text tracking-wider">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
            <span className="text-xs text-cave-text-tertiary mt-2 uppercase tracking-wider">
              {config.label}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 mt-8">
          <button
            onClick={() => resetTimer(sessionType)}
            className="p-3 rounded-xl bg-cave-bg-tertiary border border-cave-border text-cave-text-secondary hover:text-cave-text transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={toggleTimer}
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center text-cave-bg font-bold transition-all",
              isRunning
                ? "bg-cave-orange shadow-[0_0_20px_rgba(255,138,0,0.3)]"
                : "bg-cave-neon shadow-[0_0_20px_rgba(0,255,136,0.3)]"
            )}
          >
            {isRunning ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
          </button>

          <div className="p-3 rounded-xl bg-cave-bg-tertiary border border-cave-border">
            <div className="text-center">
              <span className="text-lg font-bold text-cave-text">{pomodoroCount}</span>
              <p className="text-[8px] text-cave-text-tertiary">sessões</p>
            </div>
          </div>
        </div>
      </div>

      {/* Today Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="cave-card p-3 text-center">
          <Timer className="w-4 h-4 text-cave-cyan mx-auto mb-1" />
          <p className="text-lg font-bold text-cave-text">{todayMinutes} min</p>
          <p className="text-[10px] text-cave-text-tertiary">Tempo focado</p>
        </div>
        <div className="cave-card p-3 text-center">
          <Zap className="w-4 h-4 text-cave-neon mx-auto mb-1" />
          <p className="text-lg font-bold text-cave-text">{todayXp} XP</p>
          <p className="text-[10px] text-cave-text-tertiary">Ganho hoje</p>
        </div>
      </div>

      {/* Session History */}
      {sessions.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-cave-text">Sessões de Hoje</h3>
          {sessions.map((session) => (
            <div
              key={session.id}
              className="flex items-center justify-between p-3 rounded-xl bg-cave-bg-tertiary/50 border border-cave-border"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-cave-neon/10 flex items-center justify-center">
                  <Timer className="w-3 h-3 text-cave-neon" />
                </div>
                <div>
                  <p className="text-xs font-medium text-cave-text">
                    {sessionConfig[session.type].label} — {session.duration}min
                  </p>
                  <p className="text-[10px] text-cave-text-tertiary">{session.completedAt}</p>
                </div>
              </div>
              <span className="text-xs text-cave-neon font-medium">+{session.xpEarned} XP</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
