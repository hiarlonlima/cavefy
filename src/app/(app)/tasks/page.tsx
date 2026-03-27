"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTasksStore, type Task } from "@/stores/use-tasks-store";
import { useUserStore } from "@/stores/use-user-store";
import {
  Plus,
  X,
  Check,
  Circle,
  Clock,
  AlertTriangle,
  Filter,
  Zap,
} from "lucide-react";

type FilterTab = "all" | "today" | "week" | "done";

const priorityConfig = {
  LOW: { color: "text-cave-cyan", bg: "bg-cave-cyan/10", border: "border-cave-cyan/20", label: "Baixa" },
  MEDIUM: { color: "text-cave-yellow", bg: "bg-cave-yellow/10", border: "border-cave-yellow/20", label: "Média" },
  HIGH: { color: "text-cave-orange", bg: "bg-cave-orange/10", border: "border-cave-orange/20", label: "Alta" },
  URGENT: { color: "text-cave-red", bg: "bg-cave-red/10", border: "border-cave-red/20", label: "Urgente" },
};

function TaskCard({ task, onComplete }: { task: Task; onComplete: () => void }) {
  const prio = priorityConfig[task.priority];
  const isDone = task.status === "DONE";
  const today = new Date().toISOString().split("T")[0];
  const isOverdue = task.dueDate && task.dueDate < today && !isDone;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={cn(
        "p-4 rounded-2xl border transition-all",
        isDone
          ? "bg-cave-neon/5 border-cave-neon/10 opacity-60"
          : isOverdue
          ? "bg-cave-red/5 border-cave-red/15"
          : "bg-cave-card border-cave-border hover:border-cave-border-active"
      )}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={onComplete}
          className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 transition-all",
            isDone
              ? "bg-cave-neon text-cave-bg"
              : "border-2 border-cave-border hover:border-cave-neon/50"
          )}
        >
          {isDone ? <Check className="w-4 h-4" strokeWidth={3} /> : <Circle className="w-3 h-3 text-cave-text-tertiary" />}
        </button>

        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "text-sm font-semibold",
            isDone ? "text-cave-text-secondary line-through" : "text-cave-text"
          )}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-cave-text-tertiary mt-0.5">{task.description}</p>
          )}

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={cn("text-[10px] font-medium px-2 py-0.5 rounded-md border", prio.bg, prio.color, prio.border)}>
              {prio.label}
            </span>

            {task.dueDate && (
              <span className={cn(
                "flex items-center gap-1 text-[10px] font-medium",
                isOverdue ? "text-cave-red" : "text-cave-text-tertiary"
              )}>
                {isOverdue ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                {task.dueDate}{task.dueTime ? ` ${task.dueTime}` : ""}
              </span>
            )}

            {task.tags.map((tag) => (
              <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-cave-bg-tertiary text-cave-text-tertiary">
                {tag}
              </span>
            ))}

            <span className="text-[10px] text-cave-neon font-medium ml-auto flex items-center gap-0.5">
              <Zap className="w-3 h-3" />
              +{task.xpReward} XP
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AddTaskModal({ onClose, onAdd }: { onClose: () => void; onAdd: (task: Task) => void }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Task["priority"]>("MEDIUM");
  const [difficulty, setDifficulty] = useState(2);
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [dueTime, setDueTime] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    onAdd({
      id: `t-${Date.now()}`,
      title: title.trim(),
      priority,
      status: "TODO",
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      difficulty,
      xpReward: 10 + difficulty * 10,
      coinReward: 5 + difficulty * 5,
      tags: [],
      createdAt: new Date().toISOString().split("T")[0],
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
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        className="w-full max-w-md bg-cave-bg-secondary border border-cave-border rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-cave-text">Nova Tarefa</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-cave-hover">
            <X className="w-5 h-5 text-cave-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="O que precisa ser feito?"
            className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50"
            autoFocus
          />

          <div>
            <label className="text-xs text-cave-text-secondary block mb-1.5">Prioridade</label>
            <div className="flex gap-2">
              {(["LOW", "MEDIUM", "HIGH", "URGENT"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-xs font-medium border transition-colors",
                    priority === p
                      ? cn(priorityConfig[p].bg, priorityConfig[p].color, priorityConfig[p].border)
                      : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary"
                  )}
                >
                  {priorityConfig[p].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-xs text-cave-text-secondary block mb-1.5">Data limite</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text focus:outline-none focus:border-cave-neon/50"
              />
            </div>
            <div className="w-24">
              <label className="text-xs text-cave-text-secondary block mb-1.5">Hora</label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text focus:outline-none focus:border-cave-neon/50"
              />
            </div>
            <div>
              <label className="text-xs text-cave-text-secondary block mb-1.5">Dificuldade</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={cn(
                      "w-8 h-10 rounded-lg text-xs font-bold border transition-all",
                      d <= difficulty
                        ? "bg-cave-neon/15 border-cave-neon/30 text-cave-neon"
                        : "bg-cave-bg-tertiary border-cave-border text-cave-text-tertiary"
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!title.trim()}
            className="w-full py-3 rounded-xl bg-cave-neon text-cave-bg font-semibold text-sm hover:bg-cave-neon-dim transition-colors disabled:opacity-40 glow-green"
          >
            Criar Tarefa
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function TasksPage() {
  const tasks = useTasksStore((s) => s.tasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const addTask = useTasksStore((s) => s.addTask);
  const addXp = useUserStore((s) => s.addXp);
  const addCoins = useUserStore((s) => s.addCoins);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<FilterTab>("all");

  const today = new Date().toISOString().split("T")[0];

  function handleComplete(task: Task) {
    if (task.status === "DONE") return;
    completeTask(task.id);
    addXp(task.xpReward);
    addCoins(task.coinReward);
  }

  const filteredTasks = tasks.filter((t) => {
    if (filter === "today") return t.dueDate === today && t.status !== "DONE";
    if (filter === "week") return t.status !== "DONE";
    if (filter === "done") return t.status === "DONE";
    return t.status !== "DONE" && t.status !== "CANCELLED";
  });

  const tabs: { key: FilterTab; label: string; count: number }[] = [
    { key: "all", label: "Pendentes", count: tasks.filter((t) => t.status !== "DONE" && t.status !== "CANCELLED").length },
    { key: "today", label: "Hoje", count: tasks.filter((t) => t.dueDate === today && t.status !== "DONE").length },
    { key: "done", label: "Concluídas", count: tasks.filter((t) => t.status === "DONE").length },
  ];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-cave-text">Tarefas</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cave-neon/10 border border-cave-neon/20 text-cave-neon text-sm font-medium hover:bg-cave-neon/15 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nova
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
              filter === tab.key
                ? "bg-cave-neon/10 border-cave-neon/20 text-cave-neon"
                : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary hover:text-cave-text"
            )}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Task list */}
      <div className="space-y-3">
        <AnimatePresence mode="popLayout">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={() => handleComplete(task)}
            />
          ))}
        </AnimatePresence>

        {filteredTasks.length === 0 && (
          <div className="text-center py-12">
            <p className="text-cave-text-tertiary text-sm">Nenhuma tarefa encontrada</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && <AddTaskModal onClose={() => setShowModal(false)} onAdd={addTask} />}
      </AnimatePresence>
    </div>
  );
}
