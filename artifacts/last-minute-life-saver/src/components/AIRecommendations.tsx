import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

interface Rec {
  id: number; type: string; icon: string; iconBg: string;
  title: string; reason: string; action: string;
  actionType: "create-task" | "navigate" | "dismiss";
  actionTarget?: string;
}

const TODAY = new Date().toISOString().slice(0, 10);

const INITIAL_RECS: Rec[] = [
  { id: 1, type: "Focus Block", icon: "🧠", iconBg: "bg-violet-100", title: "Block 2 hours for deep work on the investor pitch", reason: "You have an uninterrupted window from 10–12 PM tomorrow based on your calendar.", action: "Create Focus Task", actionType: "create-task", actionTarget: "Focus Block: Investor Pitch Deck (2 hrs)" },
  { id: 2, type: "Delegation", icon: "🤝", iconBg: "bg-blue-100", title: "Delegate code review to a teammate", reason: "You have a high-priority task due today — freeing up time could help.", action: "Open Tasks", actionType: "navigate", actionTarget: "/tasks" },
  { id: 3, type: "Risk Alert", icon: "🚨", iconBg: "bg-rose-100", title: "Q3 Report is at risk — start now", reason: "At current pace, the report won't be ready by 5 PM. Start immediately.", action: "View Task", actionType: "navigate", actionTarget: "/tasks" },
  { id: 4, type: "Optimization", icon: "⚡", iconBg: "bg-amber-100", title: "Batch similar tasks to save 45 minutes", reason: "3 email follow-ups can be handled together in one focused session.", action: "Create Batch Task", actionType: "create-task", actionTarget: "Batch Email Follow-ups (45 min)" },
];

export default function AIRecommendations() {
  const { addTask, toast } = useApp();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState<number | null>(null);

  const visible = INITIAL_RECS.filter(r => !dismissed.has(r.id));

  async function handleAction(rec: Rec) {
    setLoading(rec.id);
    await new Promise(r => setTimeout(r, 400));

    if (rec.actionType === "create-task" && rec.actionTarget) {
      addTask({ title: rec.actionTarget, description: `Created from AI recommendation: ${rec.reason}`, priority: "Medium", status: "Todo", due: `${TODAY}T17:00`, tag: "AI Planner", estimatedTime: "", subtasks: [] });
      setDismissed(p => new Set(p).add(rec.id));
    } else if (rec.actionType === "navigate" && rec.actionTarget) {
      navigate(rec.actionTarget);
    } else if (rec.actionType === "dismiss") {
      setDismissed(p => new Set(p).add(rec.id));
    }
    setLoading(null);
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">AI</span>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">AI Recommendations</h2>
            <p className="text-xs text-slate-400">{visible.length} active suggestions</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Live</span>
          </div>
          <button onClick={() => navigate("/ai-planner")} className="text-xs text-violet-600 font-semibold bg-violet-50 hover:bg-violet-100 px-2.5 py-1 rounded-lg transition-colors">AI Planner →</button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="py-10 text-center text-slate-400">
          <p className="text-2xl mb-1">✨</p>
          <p className="text-sm font-medium">All recommendations actioned!</p>
          <button onClick={() => setDismissed(new Set())} className="mt-2 text-xs text-violet-600 font-semibold hover:underline">Refresh</button>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visible.map(rec => (
            <div key={rec.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-violet-200 dark:hover:border-violet-700 hover:shadow-md transition-all duration-200 group bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-800 dark:to-slate-800">
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-9 h-9 rounded-xl ${rec.iconBg} flex items-center justify-center text-lg flex-shrink-0 group-hover:scale-110 transition-transform`}>{rec.icon}</div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md">{rec.type}</span>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-1.5 leading-snug">{rec.title}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">{rec.reason}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleAction(rec)}
                  disabled={loading === rec.id}
                  className="flex-1 text-xs font-semibold text-violet-600 hover:text-white bg-violet-50 hover:bg-violet-600 border border-violet-200 hover:border-violet-600 py-2 px-3 rounded-lg transition-all duration-200 disabled:opacity-50"
                >
                  {loading === rec.id ? "..." : rec.action}
                </button>
                <button onClick={() => { setDismissed(p => new Set(p).add(rec.id)); toast("Recommendation dismissed", "info"); }} className="text-xs text-slate-400 hover:text-rose-500 hover:bg-rose-50 px-2 py-2 rounded-lg transition-colors">✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
