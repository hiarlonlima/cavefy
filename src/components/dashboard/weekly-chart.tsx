"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useHabitsStore } from "@/stores/use-habits-store";
import { useTasksStore } from "@/stores/use-tasks-store";

const dayLabels = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-cave-bg-elevated border border-cave-border rounded-lg px-3 py-2 shadow-xl">
      <p className="text-xs font-semibold text-cave-text mb-1">{label}</p>
      <p className="text-xs text-cave-neon">{payload[0].value} XP</p>
    </div>
  );
}

export function WeeklyChart() {
  const habits = useHabitsStore((s) => s.habits);
  const tasks = useTasksStore((s) => s.tasks);

  const { weekData, todayIndex, totalXp } = useMemo(() => {
    const now = new Date();
    const currentDay = now.getDay(); // 0=Dom, 1=Seg, ..., 6=Sáb

    // Display order: Seg, Ter, Qua, Qui, Sex, Sáb, Dom
    const displayOrder = [1, 2, 3, 4, 5, 6, 0];
    let todayIdx = -1;

    const data = displayOrder.map((dayNum, i) => {
      if (dayNum === currentDay) todayIdx = i;

      // Calculate date for this day of the week
      let diff = dayNum - currentDay;
      if (diff > 0) diff -= 7; // Only show past/current days

      const date = new Date(now);
      date.setDate(date.getDate() + diff);
      const dateStr = date.toISOString().split("T")[0];

      // Sum XP from completed tasks on that date
      const tasksXp = tasks
        .filter((t) => t.status === "DONE" && t.completedAt?.startsWith(dateStr))
        .reduce((sum, t) => sum + t.xpReward, 0);

      // Habits XP only available for today
      const habitsXp = dayNum === currentDay
        ? habits.filter((h) => h.completedToday).reduce((sum, h) => sum + h.xpReward, 0)
        : 0;

      return {
        day: dayLabels[dayNum],
        xp: tasksXp + habitsXp,
      };
    });

    const total = data.reduce((sum, d) => sum + d.xp, 0);
    return { weekData: data, todayIndex: todayIdx, totalXp: total };
  }, [habits, tasks]);

  const avgXp = weekData.length > 0 ? Math.round(totalXp / 7) : 0;

  return (
    <div className="cave-card p-4 space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-cave-text">Produtividade Semanal</h3>
        <p className="text-xs text-cave-text-secondary mt-0.5">XP ganho por dia</p>
      </div>

      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weekData} barSize={28}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#5a5e72", fontSize: 11 }}
            />
            <YAxis hide />
            <Tooltip content={<CustomTooltip />} cursor={false} />
            <Bar dataKey="xp" radius={[6, 6, 0, 0]}>
              {weekData.map((_, index) => (
                <Cell
                  key={index}
                  fill={index === todayIndex ? "#00ff88" : "#1c1e28"}
                  stroke={index === todayIndex ? "#00ff88" : "#2a2d42"}
                  strokeWidth={1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-cave-text-secondary">
          Total: <span className="text-cave-neon font-semibold">{totalXp} XP</span>
        </span>
        <span className="text-cave-text-tertiary">
          Média: {avgXp} XP/dia
        </span>
      </div>
    </div>
  );
}
