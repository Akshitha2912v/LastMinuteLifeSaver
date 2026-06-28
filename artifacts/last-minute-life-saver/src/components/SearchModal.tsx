import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

interface Props { onClose: () => void; }

const priorityColor: Record<string, string> = { Critical: "text-rose-600", High: "text-orange-500", Medium: "text-amber-500", Low: "text-slate-400" };
const statusColor: Record<string, string> = { Done: "text-emerald-600", "In Progress": "text-blue-600", Todo: "text-slate-400" };

export default function SearchModal({ onClose }: Props) {
  const { tasks, schedule } = useApp();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const q = query.toLowerCase().trim();
  const matchedTasks = q ? tasks.filter(t => t.title.toLowerCase().includes(q) || t.tag.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)) : [];
  const matchedSchedule = q ? schedule.filter(s => s.title.toLowerCase().includes(q) || s.tag.toLowerCase().includes(q)) : [];
  const hasResults = matchedTasks.length > 0 || matchedSchedule.length > 0;

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-20 px-4" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-100 dark:border-slate-700">
          <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search tasks, schedule, pages..."
            className="flex-1 text-sm text-slate-700 dark:text-slate-200 bg-transparent outline-none placeholder-slate-400"
          />
          <kbd className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded font-mono">ESC</kbd>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {!q && (
            <div className="p-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Quick Navigate</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: "⊞", label: "Dashboard", path: "/" }, { icon: "✓", label: "Tasks", path: "/tasks" },
                  { icon: "✦", label: "AI Planner", path: "/ai-planner" }, { icon: "◷", label: "Calendar", path: "/calendar" },
                  { icon: "↗", label: "Insights", path: "/insights" }, { icon: "⚙", label: "Settings", path: "/settings" },
                ].map(item => (
                  <button key={item.path} onClick={() => { navigate(item.path); onClose(); }} className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors text-left">
                    <span className="text-violet-500">{item.icon}</span>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {q && !hasResults && (
            <div className="py-12 text-center text-slate-400">
              <p className="text-2xl mb-1">🔍</p>
              <p className="text-sm font-medium">No results for "{query}"</p>
            </div>
          )}

          {matchedTasks.length > 0 && (
            <div className="p-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 px-1">Tasks ({matchedTasks.length})</p>
              {matchedTasks.slice(0, 6).map(t => (
                <button key={t.id} onClick={() => { navigate("/tasks"); onClose(); }} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-left">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${t.status === "Done" ? "bg-emerald-500" : t.priority === "Critical" ? "bg-rose-500" : "bg-violet-500"}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${t.status === "Done" ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-200"}`}>{t.title}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`text-xs font-medium ${priorityColor[t.priority]}`}>{t.priority}</span>
                      <span className="text-slate-300">·</span>
                      <span className={`text-xs ${statusColor[t.status]}`}>{t.status}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs text-slate-400">{t.tag}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {matchedSchedule.length > 0 && (
            <div className="p-3 border-t border-slate-100 dark:border-slate-700">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2 px-1">Schedule ({matchedSchedule.length})</p>
              {matchedSchedule.slice(0, 4).map(s => (
                <button key={s.id} onClick={() => { navigate("/calendar"); onClose(); }} className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-left">
                  <span className="text-slate-400 text-xs w-12 flex-shrink-0 font-mono">{s.time}</span>
                  <p className={`text-sm font-semibold truncate ${s.done ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-200"}`}>{s.title}</p>
                  <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-full ${s.tagColor}`}>{s.tag}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
