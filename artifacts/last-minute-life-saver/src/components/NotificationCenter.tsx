import { useEffect, useRef } from "react";
import { useApp } from "../context/AppContext";

const typeIcon: Record<string, string> = { success: "✓", error: "✕", warning: "⚠", info: "ℹ" };
const typeBg: Record<string, string> = { success: "bg-emerald-100 text-emerald-600", error: "bg-rose-100 text-rose-600", warning: "bg-amber-100 text-amber-600", info: "bg-blue-100 text-blue-600" };

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

interface Props { onClose: () => void; }

export default function NotificationCenter({ onClose }: Props) {
  const { notifications, markNotificationRead, markAllRead, clearNotifications } = useApp();
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    function handler(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div ref={ref} className="absolute right-0 top-12 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">Notifications</span>
          {unread > 0 && <span className="text-xs bg-violet-600 text-white px-1.5 py-0.5 rounded-full font-bold">{unread}</span>}
        </div>
        <div className="flex gap-1">
          {unread > 0 && <button onClick={markAllRead} className="text-xs text-violet-600 hover:text-violet-700 font-semibold px-2 py-1 rounded-lg hover:bg-violet-50 transition-colors">Mark all read</button>}
          {notifications.length > 0 && <button onClick={clearNotifications} className="text-xs text-slate-400 hover:text-rose-500 font-semibold px-2 py-1 rounded-lg hover:bg-rose-50 transition-colors">Clear</button>}
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <p className="text-2xl mb-1">🔔</p>
            <p className="text-xs font-medium">No notifications yet</p>
          </div>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`flex gap-3 px-4 py-3 border-b border-slate-50 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${!n.read ? "bg-violet-50/40 dark:bg-violet-900/20" : ""}`}
            >
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm ${typeBg[n.type]}`}>{typeIcon[n.type]}</div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{n.title}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{n.message}</p>
                <p className="text-xs text-slate-400 mt-0.5">{timeAgo(n.createdAt)}</p>
              </div>
              {!n.read && <div className="w-2 h-2 bg-violet-500 rounded-full flex-shrink-0 mt-1" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
