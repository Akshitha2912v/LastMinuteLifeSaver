import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import ConfirmDialog from "./ConfirmDialog";

const riskConfig = (p: string) => ({
  Critical: { dot: "bg-rose-500", badge: "bg-rose-100 text-rose-700", bar: "bg-rose-500" },
  High:     { dot: "bg-orange-500", badge: "bg-orange-100 text-orange-700", bar: "bg-orange-500" },
  Medium:   { dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700", bar: "bg-amber-500" },
  Low:      { dot: "bg-slate-400", badge: "bg-slate-100 text-slate-600", bar: "bg-slate-400" },
}[p] ?? { dot: "bg-slate-400", badge: "bg-slate-100 text-slate-600", bar: "bg-slate-400" });

function getProgress(subtasks: { done: boolean }[]): number {
  if (!subtasks.length) return 0;
  return Math.round((subtasks.filter(s => s.done).length / subtasks.length) * 100);
}

function formatDue(due: string): string {
  if (!due) return "—";
  const dt = new Date(due);
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const dateStr = due.slice(0, 10);
  const time = dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (dateStr === today) return `Today, ${time}`;
  if (dateStr === tomorrow) return `Tomorrow, ${time}`;
  return `${dt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time}`;
}

export default function HighRiskTasks() {
  const { tasks, updateTask, toggleTask } = useApp();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<number | null>(null);
  const [confirmComplete, setConfirmComplete] = useState<number | null>(null);

  const highRisk = tasks
    .filter(t => t.status !== "Done" && (t.priority === "Critical" || t.priority === "High"))
    .slice(0, 5);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">High Risk Tasks</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-rose-50 text-rose-600 font-semibold px-2.5 py-1 rounded-full">{highRisk.length} items</span>
          <button onClick={() => navigate("/tasks")} className="text-xs text-violet-600 font-semibold bg-violet-50 hover:bg-violet-100 px-2.5 py-1 rounded-lg transition-colors">View All</button>
        </div>
      </div>

      <div className="p-4 space-y-2 max-h-[420px] overflow-y-auto">
        {highRisk.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <p className="text-2xl mb-1">🎉</p>
            <p className="text-xs font-medium">No high risk tasks!</p>
          </div>
        )}
        {highRisk.map(task => {
          const cfg = riskConfig(task.priority);
          const progress = getProgress(task.subtasks);
          const isExpanded = expanded === task.id;
          const isOverdue = task.due && new Date(task.due) < new Date();
          return (
            <div key={task.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 hover:shadow-sm transition-all duration-200">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0 cursor-pointer" onClick={() => setExpanded(isExpanded ? null : task.id)}>
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot} ${task.priority === "Critical" ? "animate-pulse" : ""}`} />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{task.title}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>{task.priority}</span>
                  <button onClick={() => setExpanded(isExpanded ? null : task.id)} className={`w-6 h-6 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-400 transition-all ${isExpanded ? "rotate-180" : ""}`}>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-2 text-xs text-slate-500 dark:text-slate-400">
                <span className={isOverdue ? "text-rose-500 font-semibold" : ""}>⏰ {formatDue(task.due)}</span>
                <span>· {task.tag}</span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-400">{task.subtasks.filter(s => s.done).length}/{task.subtasks.length} subtasks</span>
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full transition-all duration-500 ${cfg.bar}`} style={{ width: `${progress}%` }} />
                </div>
              </div>

              {isExpanded && (
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
                  <div className="flex gap-2">
                    {(["Critical", "High", "Medium", "Low"] as const).map(p => (
                      <button key={p} onClick={() => updateTask(task.id, { priority: p })} className={`text-xs font-bold px-2 py-1 rounded-lg border transition-all ${task.priority === p ? riskConfig(p).badge + " border-transparent" : "text-slate-400 border-slate-200 dark:border-slate-600 hover:border-slate-300"}`}>{p}</button>
                    ))}
                  </div>
                  <button onClick={() => setConfirmComplete(task.id)} className="w-full text-xs font-bold bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 py-1.5 rounded-lg transition-colors">Mark Complete</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {confirmComplete !== null && (
        <ConfirmDialog
          title="Mark as Complete?"
          message="This will mark the task as done and move it out of high risk."
          confirmLabel="Complete"
          onConfirm={() => { toggleTask(confirmComplete); setConfirmComplete(null); setExpanded(null); }}
          onCancel={() => setConfirmComplete(null)}
        />
      )}
    </div>
  );
}
