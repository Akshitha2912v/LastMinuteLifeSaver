import { useMemo } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from "recharts";
import { useApp } from "../context/AppContext";

const COLORS = ["#7c3aed", "#2563eb", "#059669", "#d97706", "#dc2626", "#0891b2", "#7c3aed", "#be185d"];

function StatPill({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color: string }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700">
      <p className="text-3xl font-bold" style={{ color }}>{value}</p>
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">{label}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">{title}</h2>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function Insights() {
  const { tasks, computedStats } = useApp();
  const now = new Date();

  const data = useMemo(() => {
    // By status
    const byStatus = [
      { name: "Done", value: tasks.filter(t => t.status === "Done").length, color: "#059669" },
      { name: "In Progress", value: tasks.filter(t => t.status === "In Progress").length, color: "#7c3aed" },
      { name: "Todo", value: tasks.filter(t => t.status === "Todo").length, color: "#94a3b8" },
    ].filter(d => d.value > 0);

    // By priority
    const byPriority = [
      { name: "Critical", count: tasks.filter(t => t.priority === "Critical").length, done: tasks.filter(t => t.priority === "Critical" && t.status === "Done").length, fill: "#dc2626" },
      { name: "High", count: tasks.filter(t => t.priority === "High").length, done: tasks.filter(t => t.priority === "High" && t.status === "Done").length, fill: "#d97706" },
      { name: "Medium", count: tasks.filter(t => t.priority === "Medium").length, done: tasks.filter(t => t.priority === "Medium" && t.status === "Done").length, fill: "#f59e0b" },
      { name: "Low", count: tasks.filter(t => t.priority === "Low").length, done: tasks.filter(t => t.priority === "Low" && t.status === "Done").length, fill: "#94a3b8" },
    ];

    // By tag/category
    const tagMap: Record<string, { total: number; done: number }> = {};
    tasks.forEach(t => {
      if (!tagMap[t.tag]) tagMap[t.tag] = { total: 0, done: 0 };
      tagMap[t.tag].total++;
      if (t.status === "Done") tagMap[t.tag].done++;
    });
    const byCategory = Object.entries(tagMap)
      .map(([name, { total, done }]) => ({ name, total, done, rate: total > 0 ? Math.round((done / total) * 100) : 0 }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);

    // Weekly trend (last 7 days)
    const weeklyData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - i));
      const dateStr = d.toISOString().slice(0, 10);
      const dayTasks = tasks.filter(t => t.due.startsWith(dateStr));
      const done = dayTasks.filter(t => t.status === "Done").length;
      const total = dayTasks.length;
      return {
        day: d.toLocaleDateString("en-US", { weekday: "short" }),
        date: dateStr,
        total,
        done,
        pending: total - done,
        rate: total > 0 ? Math.round((done / total) * 100) : 0,
        score: Math.min(100, done * 15 + (total === 0 ? 50 : 0)),
      };
    });

    // Monthly trend (last 6 months)
    const monthlyData = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now);
      d.setMonth(now.getMonth() - (5 - i));
      const y = d.getFullYear();
      const m = d.getMonth();
      const monthStr = `${y}-${String(m + 1).padStart(2, "0")}`;
      const monthTasks = tasks.filter(t => t.due.startsWith(monthStr));
      const done = monthTasks.filter(t => t.status === "Done").length;
      const total = monthTasks.length;
      return {
        month: d.toLocaleDateString("en-US", { month: "short" }),
        total,
        done,
        rate: total > 0 ? Math.round((done / total) * 100) : 0,
      };
    });

    // Subtask completion
    const totalSubtasks = tasks.reduce((s, t) => s + t.subtasks.length, 0);
    const doneSubtasks = tasks.reduce((s, t) => s + t.subtasks.filter(sub => sub.done).length, 0);

    return { byStatus, byPriority, byCategory, weeklyData, monthlyData, totalSubtasks, doneSubtasks };
  }, [tasks]);

  const completionRate = tasks.length > 0 ? Math.round((computedStats.completed / tasks.length) * 100) : 0;
  const overdue = computedStats.overdue;

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 shadow-xl text-xs">
        <p className="font-bold text-slate-700 dark:text-slate-200 mb-1">{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-slate-500 dark:text-slate-400">{p.name}:</span>
            <span className="font-bold text-slate-700 dark:text-slate-200">{p.value}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Analytics & Insights</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Real-time productivity metrics from your {tasks.length} tasks</p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatPill label="Productivity Score" value={`${computedStats.productivityScore}%`} sub="Based on completion rate" color="#7c3aed" />
        <StatPill label="Completion Rate" value={`${completionRate}%`} sub={`${computedStats.completed} of ${tasks.length} tasks done`} color="#059669" />
        <StatPill label="Overdue Tasks" value={overdue} sub={overdue === 0 ? "You're on track! 🎉" : "Needs attention"} color={overdue > 0 ? "#dc2626" : "#059669"} />
        <StatPill label="Subtask Progress" value={`${data.totalSubtasks > 0 ? Math.round((data.doneSubtasks / data.totalSubtasks) * 100) : 0}%`} sub={`${data.doneSubtasks} of ${data.totalSubtasks} subtasks`} color="#2563eb" />
      </div>

      {/* Weekly Trend + Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
          <SectionTitle title="Weekly Task Completion" sub="Last 7 days — tasks due vs completed" />
          {data.weeklyData.some(d => d.total > 0) ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.weeklyData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="done" name="Completed" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-slate-400">
              <div className="text-center"><p className="text-2xl mb-1">📊</p><p className="text-xs">No tasks due this week yet</p></div>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
          <SectionTitle title="Task Status" sub="Current distribution" />
          {data.byStatus.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={data.byStatus} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                    {data.byStatus.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(val: number, name: string) => [val, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {data.byStatus.map(d => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-xs text-slate-600 dark:text-slate-300">{d.name}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-slate-400 text-xs">No tasks yet</div>
          )}
        </div>
      </div>

      {/* Productivity Trend + Priority */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
          <SectionTitle title="Weekly Completion Rate" sub="% of due tasks completed per day" />
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data.weeklyData}>
              <defs>
                <linearGradient id="rateGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={v => `${v}%`} />
              <Tooltip formatter={(val: number) => [`${val}%`, "Completion Rate"]} />
              <Area type="monotone" dataKey="rate" name="Rate" stroke="#7c3aed" strokeWidth={2.5} fill="url(#rateGrad)" dot={{ fill: "#7c3aed", r: 3 }} activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
          <SectionTitle title="Priority Breakdown" sub="Tasks by priority level" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.byPriority} layout="vertical" barCategoryGap="25%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} width={55} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="done" name="Done" radius={[0, 3, 3, 0]}>
                {data.byPriority.map((entry, index) => <Cell key={index} fill={entry.fill} opacity={1} />)}
              </Bar>
              <Bar dataKey="count" name="Total" fill="#e2e8f0" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <SectionTitle title="Monthly Trend" sub="Task volume and completions over the last 6 months" />
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data.monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="total" name="Total Tasks" stroke="#7c3aed" strokeWidth={2.5} dot={{ r: 4, fill: "#7c3aed" }} activeDot={{ r: 6 }} />
            <Line type="monotone" dataKey="done" name="Completed" stroke="#059669" strokeWidth={2.5} dot={{ r: 4, fill: "#059669" }} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
        <SectionTitle title="Category Breakdown" sub="Task completion rate by category" />
        {data.byCategory.length > 0 ? (
          <div className="space-y-3">
            {data.byCategory.map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-3">
                <div className="w-24 flex-shrink-0">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{cat.name}</p>
                  <p className="text-xs text-slate-400">{cat.done}/{cat.total}</p>
                </div>
                <div className="flex-1 bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-700"
                    style={{ width: `${cat.rate}%`, background: COLORS[i % COLORS.length] }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 w-10 text-right">{cat.rate}%</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400"><p className="text-2xl mb-1">📊</p><p className="text-xs">Add tasks with categories to see breakdown</p></div>
        )}
      </div>
    </div>
  );
}
