"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTasksStore } from "@/stores/use-tasks-store";
import { ChevronRight, Circle, Clock, AlertTriangle } from "lucide-react";
import Link from "next/link";

const priorityConfig = {
  LOW: { color: "text-cave-cyan", bg: "bg-cave-cyan/10", label: "Baixa" },
  MEDIUM: { color: "text-cave-yellow", bg: "bg-cave-yellow/10", label: "Média" },
  HIGH: { color: "text-cave-orange", bg: "bg-cave-orange/10", label: "Alta" },
  URGENT: { color: "text-cave-red", bg: "bg-cave-red/10", label: "Urgente" },
};

export function TasksPreview() {
  const allTasks = useTasksStore((s) => s.tasks);
  const completeTask = useTasksStore((s) => s.completeTask);
  const today = new Date().toISOString().split("T")[0];
  const tasks = allTasks.filter((t) => t.status !== "DONE" && t.status !== "CANCELLED");
  const todayTasks = tasks.filter((t) => t.dueDate === today);
  const overdueTasks = tasks.filter((t) => t.dueDate && t.dueDate < today);

  return (
    <div className="cave-card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-cave-text">Tarefas Pendentes</h3>
          <p className="text-xs text-cave-text-secondary mt-0.5">
            {todayTasks.length} para hoje · {overdueTasks.length > 0 && (
              <span className="text-cave-red">{overdueTasks.length} atrasada(s)</span>
            )}
          </p>
        </div>
        <Link href="/tasks" className="flex items-center gap-1 text-xs text-cave-neon hover:underline">
          Ver todas <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      <div className="space-y-2">
        {tasks.slice(0, 5).map((task, i) => {
          const prio = priorityConfig[task.priority];
          const isOverdue = task.dueDate && task.dueDate < today;

          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-2.5 rounded-xl bg-cave-bg-tertiary/50 border border-transparent hover:border-cave-border transition-all group"
            >
              <button
                onClick={() => completeTask(task.id)}
                className="w-6 h-6 rounded-md border border-cave-border flex-shrink-0 flex items-center justify-center hover:border-cave-neon hover:bg-cave-neon/10 transition-colors"
              >
                <Circle className="w-3 h-3 text-cave-text-tertiary group-hover:text-cave-neon" />
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-cave-text truncate">{task.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded", prio.bg, prio.color)}>
                    {prio.label}
                  </span>
                  {task.dueDate && (
                    <span className={cn(
                      "flex items-center gap-0.5 text-[10px]",
                      isOverdue ? "text-cave-red" : "text-cave-text-tertiary"
                    )}>
                      {isOverdue ? <AlertTriangle className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                      {task.dueDate}{task.dueTime ? ` ${task.dueTime}` : ""}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-[10px] text-cave-neon font-medium">+{task.xpReward}xp</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
