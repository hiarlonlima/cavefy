"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Target,
  Plus,
  X,
  ChevronRight,
  Calendar,
  CheckCircle2,
  Circle,
  Trash2,
} from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useGoalsStore, type Goal } from "@/stores/use-goals-store";
import { useUserStore } from "@/stores/use-user-store";

const timeframeConfig = {
  SHORT: {
    label: "Curto prazo",
    color: "cyan" as const,
    badge: "bg-cave-cyan/10 text-cave-cyan border-cave-cyan/20",
  },
  MEDIUM: {
    label: "Médio prazo",
    color: "purple" as const,
    badge: "bg-cave-purple/10 text-cave-purple border-cave-purple/20",
  },
  LONG: {
    label: "Longo prazo",
    color: "orange" as const,
    badge: "bg-cave-orange/10 text-cave-orange border-cave-orange/20",
  },
};

const xpByTimeframe = { SHORT: 100, MEDIUM: 200, LONG: 500 };

function GoalCard({ goal, onComplete }: { goal: Goal; onComplete: (xp: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [newTask, setNewTask] = useState("");
  const toggleGoalTask = useGoalsStore((s) => s.toggleGoalTask);
  const addGoalTask = useGoalsStore((s) => s.addGoalTask);
  const removeGoalTask = useGoalsStore((s) => s.removeGoalTask);
  const removeGoal = useGoalsStore((s) => s.removeGoal);

  const tf = timeframeConfig[goal.timeframe];
  const completedTasks = goal.tasks.filter((t) => t.done).length;
  const progress =
    goal.tasks.length > 0
      ? Math.round((completedTasks / goal.tasks.length) * 100)
      : 0;

  function handleToggleTask(taskId: string) {
    const task = goal.tasks.find((t) => t.id === taskId);
    toggleGoalTask(goal.id, taskId);

    // Check if all tasks done after toggle
    if (task && !task.done) {
      const willBeAllDone =
        goal.tasks.filter((t) => t.id !== taskId).every((t) => t.done);
      if (willBeAllDone && goal.tasks.length > 0) {
        onComplete(goal.xpReward);
      }
    }
  }

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;
    addGoalTask(goal.id, newTask.trim());
    setNewTask("");
  }

  return (
    <motion.div layout className="cave-card overflow-hidden">
      <div
        className="p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
              `bg-cave-${tf.color}/10 border border-cave-${tf.color}/20`
            )}
          >
            <Target className={cn("w-5 h-5", `text-cave-${tf.color}`)} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3
                  className={cn(
                    "text-sm font-semibold",
                    goal.completed
                      ? "text-cave-neon line-through"
                      : "text-cave-text"
                  )}
                >
                  {goal.title}
                </h3>
                {goal.description && (
                  <p className="text-xs text-cave-text-tertiary mt-0.5">
                    {goal.description}
                  </p>
                )}
              </div>
              <ChevronRight
                className={cn(
                  "w-4 h-4 text-cave-text-tertiary transition-transform flex-shrink-0",
                  expanded && "rotate-90"
                )}
              />
            </div>

            <div className="flex items-center gap-2 mt-2">
              <span
                className={cn(
                  "text-[10px] font-medium px-2 py-0.5 rounded-md border",
                  tf.badge
                )}
              >
                {tf.label}
              </span>
              {goal.targetDate && (
                <span className="text-[10px] text-cave-text-tertiary flex items-center gap-0.5">
                  <Calendar className="w-3 h-3" />
                  {goal.targetDate}
                </span>
              )}
              <span className="text-[10px] text-cave-neon font-medium ml-auto">
                +{goal.xpReward} XP
              </span>
            </div>

            <div className="mt-3">
              <ProgressBar
                value={progress}
                color={goal.completed ? "green" : tf.color}
                size="sm"
                showLabel
                label={
                  goal.tasks.length > 0
                    ? `${completedTasks}/${goal.tasks.length} tarefas`
                    : "Sem subtarefas"
                }
              />
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2 border-t border-cave-border pt-3">
              {goal.tasks.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg group",
                    task.done ? "bg-cave-neon/5" : "bg-cave-bg-tertiary/50"
                  )}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleTask(task.id);
                    }}
                  >
                    {task.done ? (
                      <CheckCircle2 className="w-4 h-4 text-cave-neon flex-shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-cave-text-tertiary flex-shrink-0 hover:text-cave-neon" />
                    )}
                  </button>
                  <span
                    className={cn(
                      "text-xs flex-1",
                      task.done
                        ? "text-cave-text-secondary line-through"
                        : "text-cave-text"
                    )}
                  >
                    {task.title}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeGoalTask(goal.id, task.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3 text-cave-text-tertiary hover:text-cave-red" />
                  </button>
                </div>
              ))}

              {/* Add subtask */}
              <form
                onSubmit={handleAddTask}
                className="flex items-center gap-2 mt-2"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Adicionar subtarefa..."
                  className="flex-1 px-3 py-2 rounded-lg bg-cave-bg-tertiary border border-cave-border text-xs text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg bg-cave-neon/10 text-cave-neon text-xs font-medium hover:bg-cave-neon/20 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </form>

              {/* Delete goal */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeGoal(goal.id);
                }}
                className="flex items-center gap-1.5 text-[10px] text-cave-red/60 hover:text-cave-red transition-colors mt-2"
              >
                <Trash2 className="w-3 h-3" />
                Excluir meta
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function GoalsPage() {
  const userId = useUserStore((s) => s.id);
  const addXp = useUserStore((s) => s.addXp);
  const addCoins = useUserStore((s) => s.addCoins);
  const allGoals = useGoalsStore((s) => s.goals);
  const addGoal = useGoalsStore((s) => s.addGoal);

  const goals = allGoals.filter((g) => g.userId === userId);
  const activeGoals = goals.filter((g) => !g.completed);
  const completedGoals = goals.filter((g) => g.completed);

  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeframe, setTimeframe] = useState<"SHORT" | "MEDIUM" | "LONG">("SHORT");
  const [targetDate, setTargetDate] = useState("");

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    addGoal({
      userId,
      title: title.trim(),
      description: description.trim() || undefined,
      timeframe,
      targetDate: targetDate || undefined,
      xpReward: xpByTimeframe[timeframe],
      tasks: [],
    });

    setTitle("");
    setDescription("");
    setTimeframe("SHORT");
    setTargetDate("");
    setShowModal(false);
  }

  function handleGoalComplete(xp: number) {
    addXp(xp);
    addCoins(Math.round(xp / 2));
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-cave-text">Metas</h1>
          <p className="text-sm text-cave-text-secondary mt-0.5">
            {activeGoals.length} meta{activeGoals.length !== 1 ? "s" : ""} ativa
            {activeGoals.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cave-neon/10 border border-cave-neon/20 text-cave-neon text-sm font-medium hover:bg-cave-neon/15 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nova
        </button>
      </div>

      {/* Empty state */}
      {goals.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="cave-card p-8 text-center"
        >
          <Target className="w-12 h-12 text-cave-text-tertiary mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-cave-text">
            Nenhuma meta criada
          </h3>
          <p className="text-xs text-cave-text-tertiary mt-1">
            Crie metas de curto, médio ou longo prazo e adicione subtarefas para
            acompanhar seu progresso.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 px-4 py-2 rounded-xl bg-cave-neon text-cave-bg text-sm font-semibold hover:bg-cave-neon-dim transition-colors"
          >
            Criar primeira meta
          </button>
        </motion.div>
      )}

      {/* Active goals */}
      {activeGoals.length > 0 && (
        <div className="space-y-3">
          {activeGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onComplete={handleGoalComplete}
            />
          ))}
        </div>
      )}

      {/* Completed goals */}
      {completedGoals.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-cave-neon flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Concluídas
          </h2>
          {completedGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onComplete={handleGoalComplete}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-cave-bg-secondary border border-cave-border rounded-2xl p-6 space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-cave-text">Nova Meta</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-cave-text-tertiary hover:text-cave-text"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-xs text-cave-text-secondary block mb-1.5">
                    Título
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Aprender TypeScript avançado"
                    required
                    className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs text-cave-text-secondary block mb-1.5">
                    Descrição (opcional)
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Detalhe sua meta..."
                    className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text placeholder:text-cave-text-tertiary focus:outline-none focus:border-cave-neon/50 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs text-cave-text-secondary block mb-1.5">
                    Prazo
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["SHORT", "MEDIUM", "LONG"] as const).map((tf) => {
                      const cfg = timeframeConfig[tf];
                      return (
                        <button
                          key={tf}
                          type="button"
                          onClick={() => setTimeframe(tf)}
                          className={cn(
                            "py-2 rounded-xl border text-xs font-medium transition-all",
                            timeframe === tf
                              ? cn(cfg.badge, "border-opacity-100")
                              : "bg-cave-bg-tertiary border-cave-border text-cave-text-secondary hover:border-cave-border-active"
                          )}
                        >
                          {cfg.label}
                          <br />
                          <span className="text-[10px] opacity-60">
                            +{xpByTimeframe[tf]} XP
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs text-cave-text-secondary block mb-1.5">
                    Data alvo (opcional)
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-cave-bg-tertiary border border-cave-border text-sm text-cave-text focus:outline-none focus:border-cave-neon/50 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-cave-neon text-cave-bg font-semibold text-sm hover:bg-cave-neon-dim transition-colors glow-green"
                >
                  Criar Meta
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
