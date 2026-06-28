import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import StatCard from "../components/StatCard";
import TodaysSchedule from "../components/TodaysSchedule";
import HighRiskTasks from "../components/HighRiskTasks";
import AIRecommendations from "../components/AIRecommendations";
import UpcomingDeadlines from "../components/UpcomingDeadlines";
import RecentActivity from "../components/RecentActivity";

export default function Dashboard() {
  const { computedStats, tasks } = useApp();
  const navigate = useNavigate();
  const total = tasks.length || 1;
  const completionRate = Math.round((computedStats.completed / total) * 100);

  const stats = [
    { id: "tasks-today", label: "Tasks Today", value: computedStats.tasksToday, change: `${tasks.filter(t => t.due.startsWith(new Date().toISOString().slice(0, 10))).length} scheduled for today`, trend: "up" as const, icon: "📋", gradient: "from-violet-500 to-purple-600", bg: "bg-violet-50", text: "text-violet-600", to: "/tasks" },
    { id: "completed", label: "Completed", value: computedStats.completed, change: `${completionRate}% completion rate`, trend: "up" as const, icon: "✅", gradient: "from-emerald-500 to-teal-600", bg: "bg-emerald-50", text: "text-emerald-600", to: "/tasks" },
    { id: "overdue", label: "Overdue", value: computedStats.overdue, change: computedStats.overdue > 0 ? "Needs immediate attention" : "You're on track! 🎉", trend: computedStats.overdue > 0 ? "down" as const : "up" as const, icon: "⚠️", gradient: "from-rose-500 to-red-600", bg: "bg-rose-50", text: "text-rose-600", to: "/tasks" },
    { id: "productivity", label: "Productivity Score", value: `${computedStats.productivityScore}%`, change: `Based on ${total} tasks`, trend: computedStats.productivityScore >= 70 ? "up" as const : "down" as const, icon: "⚡", gradient: "from-amber-500 to-orange-500", bg: "bg-amber-50", text: "text-amber-600", to: "/insights" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => <StatCard key={stat.id} {...stat} />)}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2"><TodaysSchedule /></div>
        <div><HighRiskTasks /></div>
      </div>
      <AIRecommendations />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <UpcomingDeadlines />
        <RecentActivity />
      </div>
      <button onClick={() => navigate("/tasks")} className="hidden" />
    </div>
  );
}
