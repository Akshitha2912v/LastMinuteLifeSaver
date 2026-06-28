import { useState } from "react";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Navbar() {
  const [notifications] = useState(3);
  const [search, setSearch] = useState("");

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-10 shadow-sm">
      <div className="flex items-center gap-4 px-6 py-3.5">
        <div className="flex-1">
          <h1 className="text-lg font-bold text-slate-800">
            {getGreeting()}, Jordan 👋
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">{today} — You have <span className="text-violet-600 font-semibold">4 tasks</span> needing attention</p>
        </div>

        <div className="relative hidden md:block">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks, events..."
            className="pl-10 pr-4 py-2 text-sm bg-slate-100 rounded-xl border border-transparent focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:bg-white focus:border-violet-300 w-64 transition-all duration-200 text-slate-700 placeholder-slate-400"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              ×
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button className="relative w-9 h-9 rounded-xl bg-slate-100 hover:bg-violet-100 flex items-center justify-center transition-all duration-200 group">
            <svg className="w-4.5 h-4.5 text-slate-500 group-hover:text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {notifications > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-xs font-bold rounded-full flex items-center justify-center leading-none">
                {notifications}
              </span>
            )}
          </button>

          <button className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-violet-100 flex items-center justify-center transition-all duration-200 group">
            <svg className="w-4 h-4 text-slate-500 group-hover:text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>

          <div className="ml-1 flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-700 leading-tight">Jordan Smith</p>
              <p className="text-xs text-violet-600 font-medium">Pro Plan</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-violet-500/30 cursor-pointer hover:scale-105 transition-transform">
              JS
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
