import { NavLink } from "react-router-dom";
import { useApp } from "../context/AppContext";

const navItems = [
  { to: "/", label: "Dashboard", icon: "⊞", end: true },
  { to: "/tasks", label: "Tasks", icon: "✓" },
  { to: "/ai-planner", label: "AI Planner", icon: "✦", aiTag: true },
  { to: "/calendar", label: "Calendar", icon: "◷" },
  { to: "/insights", label: "Insights", icon: "↗" },
];

const bottomItems = [
  { to: "/settings", label: "Settings", icon: "⚙" },
];

export default function Sidebar() {
  const { profile, tasks, computedStats } = useApp();

  const initials = profile.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";
  const activeTasks = tasks.filter(t => t.status !== "Done").length;
  const totalToday = computedStats.tasksToday;
  const doneToday = tasks.filter(t => t.due.startsWith(new Date().toISOString().slice(0, 10)) && t.status === "Done").length;
  const progressPct = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 flex flex-col z-20 shadow-2xl">
      <div className="px-6 py-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <span className="text-white text-sm font-bold">⚡</span>
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Last-Minute</p>
            <p className="text-violet-400 text-xs font-medium">Life Saver</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest px-3 mb-3">Main Menu</p>
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                    isActive
                      ? "bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`text-base w-5 text-center ${isActive ? "text-white" : "group-hover:text-violet-400"}`}>
                      {item.icon}
                    </span>
                    <span className="flex-1 text-left">{item.label}</span>
                    {"aiTag" in item && item.aiTag && (
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${isActive ? "bg-white/20 text-white" : "bg-violet-900/50 text-violet-400"}`}>
                        AI
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="mt-6 mb-3">
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest px-3 mb-3">Quick Stats</p>
          <div className="mx-3 rounded-xl bg-slate-800/60 p-3 space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-xs">Today's Progress</span>
              <span className="text-emerald-400 text-xs font-bold">{progressPct}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1.5">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-xs">
                {doneToday} of {totalToday} tasks done
              </span>
              <span className="text-violet-400 text-xs">{activeTasks} left</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="px-3 py-4 border-t border-slate-700/50">
        {bottomItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive ? "bg-slate-700 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <span className="text-base w-5 text-center">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}

        <div className="mt-3 flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-800/60">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={profile.name}
              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {initials}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">{profile.name}</p>
            <p className="text-slate-400 text-xs truncate">{profile.plan} Plan</p>
          </div>
          <span className="text-slate-500 text-xs">⋯</span>
        </div>
      </div>
    </aside>
  );
}
