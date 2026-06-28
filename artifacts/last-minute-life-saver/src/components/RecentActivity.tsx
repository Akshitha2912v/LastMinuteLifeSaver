import { useApp } from "../context/AppContext";

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const typeIcon: Record<string, string> = { success: "✓", error: "✕", warning: "⚠", info: "ℹ" };
const typeBg: Record<string, string> = { success: "bg-emerald-100 text-emerald-600", error: "bg-rose-100 text-rose-600", warning: "bg-amber-100 text-amber-600", info: "bg-blue-100 text-blue-600" };

export default function RecentActivity() {
  const { notifications, markAllRead } = useApp();
  const recent = notifications.slice(0, 8);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Recent Activity</h2>
          <p className="text-xs text-slate-400 mt-0.5">Live feed</p>
        </div>
        {notifications.some(n => !n.read) && (
          <button onClick={markAllRead} className="text-xs text-violet-600 font-semibold bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors">Mark all read</button>
        )}
      </div>
      <div className="p-4 space-y-3">
        {recent.length === 0 && (
          <div className="text-center py-8 text-slate-400"><p className="text-2xl mb-1">📭</p><p className="text-xs font-medium">No activity yet. Complete a task to see it here!</p></div>
        )}
        {recent.map(n => (
          <div key={n.id} className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm ${typeBg[n.type]}`}>{typeIcon[n.type]}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{n.title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{n.message}</p>
              <p className="text-xs text-slate-400 mt-0.5">{timeAgo(n.createdAt)}</p>
            </div>
            {!n.read && <div className="w-2 h-2 bg-violet-500 rounded-full flex-shrink-0 mt-1" />}
          </div>
        ))}
      </div>
    </div>
  );
}
