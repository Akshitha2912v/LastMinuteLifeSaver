import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

const urgencyConfig = {
  critical: { dot: "bg-rose-500 ring-2 ring-rose-200", badge: "bg-rose-100 text-rose-700", label: "Critical" },
  high: { dot: "bg-orange-500", badge: "bg-orange-100 text-orange-700", label: "High" },
  medium: { dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700", label: "Medium" },
  low: { dot: "bg-slate-400", badge: "bg-slate-100 text-slate-600", label: "Low" },
};

function getUrgency(due: string, priority: string): keyof typeof urgencyConfig {
  const now = new Date();
  const dueDate = new Date(due);
  const hoursUntil = (dueDate.getTime() - now.getTime()) / 3600000;
  if (hoursUntil < 0 || priority === "Critical") return "critical";
  if (hoursUntil < 24 || priority === "High") return "high";
  if (hoursUntil < 72 || priority === "Medium") return "medium";
  return "low";
}

function formatDue(due: string): string {
  const d = new Date(due);
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const dateStr = due.slice(0, 10);
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (dateStr === today) return `Today, ${time}`;
  if (dateStr === tomorrow) return `Tomorrow, ${time}`;
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time}`;
}

export default function UpcomingDeadlines() {
  const { tasks } = useApp();
  const navigate = useNavigate();
  const upcoming = tasks
    .filter(t => t.status !== "Done" && t.due)
    .sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime())
    .slice(0, 7);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Upcoming Deadlines</h2>
          <p className="text-xs text-slate-400 mt-0.5">{upcoming.length} tasks pending</p>
        </div>
        <button onClick={() => navigate("/tasks")} className="text-xs text-violet-600 font-semibold bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors">View All</button>
      </div>
      <div className="p-4 space-y-1">
        {upcoming.length === 0 && <div className="text-center py-8 text-slate-400"><p className="text-2xl mb-1">🎯</p><p className="text-xs font-medium">No upcoming deadlines!</p></div>}
        {upcoming.map(task => {
          const urgency = getUrgency(task.due, task.priority);
          const cfg = urgencyConfig[urgency];
          return (
            <div key={task.id} onClick={() => navigate("/tasks")} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group cursor-pointer">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate group-hover:text-violet-700 dark:group-hover:text-violet-400 transition-colors">{task.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-xs ${new Date(task.due) < new Date() ? "text-rose-500 font-semibold" : "text-slate-400"}`}>{formatDue(task.due)}</span>
                  <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded">{task.tag}</span>
                </div>
              </div>
              <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>{cfg.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
