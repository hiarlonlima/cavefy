"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useHabitsStore, type Habit } from "@/stores/use-habits-store";
import { useUserStore } from "@/stores/use-user-store";
import { calculateHabitReward } from "@/lib/gamification";
import {
  Check,
  Flame,
  Plus,
  X,
  Droplets,
  Dumbbell,
  BookOpen,
  Brain,
  Salad,
  Sparkles,
  Trophy,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  droplets: Droplets,
  dumbbell: Dumbbell,
  "book-open": BookOpen,
  brain: Brain,
  salad: Salad,
  sparkles: Sparkles,
};

function HabitCard({ habit, onToggle }: { habit: Habit; onToggle: () => void }) {
  const Icon = iconMap[habit.icon] || Sparkles;
  const reward = calculateHabitReward({
    baseXp: habit.xpReward,
    baseCoins: habit.coinReward,
    difficulty: habit.difficulty,
    currentStreak: habit.currentStreak,
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative p-4 rounded-2xl border transition-all",
        habit.completedToday
          ? "bg-cave-neon/5 border-cave-neon/15"
          : "bg-cave-card border-cave-border hover:border-cave-border-active"
      )}
    >
      <div className="flex items-start gap-3">
        {/* Check button */}
        <button
          onClick={onToggle}
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all",
            habit.completedToday
              ? "bg-cave-neon text-cave-bg shadow-[0_0_12px_rgba(0,255,136,0.4)]"
              : "border-2 border-cave-border hover:border-cave-neon/50 bg-cave-bg-secondary"
          )}
        >
          {habit.completedToday ? (
            <Check className="w-5 h-5" strokeWidth={3} />
          ) : (
            <Icon className="w-4 h-4 text-cave-text-tertiary" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <h3 className={cn(
                "text-sm font-semibold",
                habit.completedToday ? "text-cave-text-secondary line-through" : "text-cave-text"
              )}>
                {habit.name}
              </h3>
              {habit.description && (
                <p className="text-xs text-cave-text-tertiary mt-0.5">{habit.description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 mt-2">
            {/* Streak */}
            <div className={cn(
              "flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold",
              habit.currentStreak >= 7 ? "bg-cave-orange/10 text-cave-orange" : "bg-cave-bg-tertiary text-cave-text-tertiary"
            )}>
              <Flame className="w-3 h-3" />
              {habit.currentStreak} dias
            </div>

            {/* Reward */}
            <span className="text-[10px] text-cave-neon font-medium">
              +{reward.totalXp} XP
              {reward.streakMultiplier > 1 && (
                <span className="text-cave-yellow ml-1">({reward.streakMultiplier}x)</span>
              )}
            </span>

            {/* Difficulty dots */}
            <div className="flex items-center gap-0.5 ml-auto">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    i < habit.difficulty ? "bg-cave-neon" : "bg-cave-bg-tertiary"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* XP popup animation */}
      <AnimatePresence>
        {habit.completedToday && (
          <motion.div
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: 1, y: -20, scale: 1 }}
            exit={{ opacity: 0, y: -40 }}
            className="absolute top-2 right-4 text-cave-neon font-bold text-sm pointer-events-none"
          >
            +{reward.totalXp} XP
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function AddHabitModal({ onClose, onAdd }: { onClose: () => void; onAdd: (habit: Habit) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState(2);
  const [category, setCategory] = useState("CUSTOM");

  const categories = [
    { value: "HEALTH", label: "Saúde" },
    { value: "FITNESS", label: "Fitness" },
    { value: "NUTRITION", label: "Nutrição" },
    { value: "HYDRATION", label: "Hidratação" },
    { value: "MINDFULNESS", label: "Mindfulness" },
    { value: "LEARNING", label: "Aprendizado" },
    { value: "PRODUCTIVITY", label: "Produtividade" },
    { value: "FINANCE", label: "Finanças" },
    { value: "CUSTOM", label: "Outro" },
  ];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      id: `h-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || undefined,
      icon: "sparkles",
      color: "#00ff88",
      frequency: "DAILY",
      category,
      targetCount: 1,
      difficulty,
      xpReward: 10 + difficulty * 5,
      coinReward: 3 + difficulty * 3,
      currentStreak: 0,
      longestStreak: 0,
      completedToday: false,
      todayCount: 0,
      isArchived: false,
    });
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="w-full max-w-md bg-cave-bg-secondary border border-cave-border rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-cave-text">Novo Hábito</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-cave-hover">
            <X className="w-5 h-5 text-cave-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Nome</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Beber 2L de água"
              className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
              autoFocus
            />
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Descrição (opcional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes sobre o hábito..."
              className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
            />
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Categoria</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
                    category === cat.value
                      ? "bg-cave-neon/10 border-cave-neon/30 text-cave-neon"
                      : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary hover:border-cave-border-active"
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">
              Dificuldade: {difficulty}/5
            </label>
            <div className="flex items-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setDifficulty(i + 1)}
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold border transition-all",
                    i < difficulty
                      ? "bg-cave-neon/15 border-cave-neon/30 text-cave-neon"
                      : "bg-cave-bg-tertiary border-cave-border text-cave-text-tertiary"
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-cave-text-tertiary mt-1">
              Recompensa: +{10 + difficulty * 5} XP · +{3 + difficulty * 3} moedas
            </p>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full py-3 rounded-xl bg-cave-neon text-cave-bg font-semibold text-sm hover:bg-cave-neon-dim transition-colors disabled:opacity-40 disabled:cursor-not-allowed glow-green"
          >
            Criar Hábito
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function HabitsPage() {
  const allHabits = useHabitsStore((s) => s.habits);
  const toggleHabit = useHabitsStore((s) => s.toggleHabit);
  const addHabit = useHabitsStore((s) => s.addHabit);
  const addXp = useUserStore((s) => s.addXp);
  const addCoins = useUserStore((s) => s.addCoins);
  const habits = allHabits.filter((h) => !h.isArchived);
  const [showModal, setShowModal] = useState(false);

  function handleToggle(habit: Habit) {
    const wasCompleted = habit.completedToday;
    toggleHabit(habit.id);
    if (!wasCompleted) {
      const reward = calculateHabitReward({
        baseXp: habit.xpReward,
        baseCoins: habit.coinReward,
        difficulty: habit.difficulty,
        currentStreak: habit.currentStreak,
      });
      addXp(reward.totalXp);
      addCoins(reward.totalCoins);
    }
  }

  const completed = habits.filter((h) => h.completedToday).length;
  const total = habits.length;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-cave-text">Hábitos</h1>
          <p className="text-sm text-cave-text-secondary mt-0.5">
            {completed}/{total} concluídos hoje
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cave-neon/10 border border-cave-neon/20 text-cave-neon text-sm font-medium hover:bg-cave-neon/15 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo
        </button>
      </div>

      {/* Completion banner */}
      {completed === total && total > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-4 rounded-2xl bg-cave-neon/10 border border-cave-neon/20 flex items-center gap-3"
        >
          <Trophy className="w-8 h-8 text-cave-yellow" />
          <div>
            <p className="text-sm font-bold text-cave-neon">Todos os hábitos concluídos! 🔥</p>
            <p className="text-xs text-cave-text-secondary">Você está no controle. Continue assim.</p>
          </div>
        </motion.div>
      )}

      {/* Habits List */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggle={() => handleToggle(habit)}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {showModal && (
          <AddHabitModal
            onClose={() => setShowModal(false)}
            onAdd={addHabit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
