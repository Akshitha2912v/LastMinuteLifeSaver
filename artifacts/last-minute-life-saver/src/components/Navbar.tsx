import { useState } from "react";
import { useApp } from "../context/AppContext";
import NotificationCenter from "./NotificationCenter";
import ProfileDropdown from "./ProfileDropdown";
import SearchModal from "./SearchModal";

function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Navbar() {
  const { notifications, profile, computedStats } = useApp();
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const unread = notifications.filter(n => !n.read).length;
  const initials = profile.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <>
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-700/60 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4 px-6 py-3.5">
          <div className="flex-1">
            <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100">{getGreeting()}, {profile.name.split(" ")[0]} 👋</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {today} —{" "}
              {computedStats.overdue > 0 ? <><span className="text-rose-500 font-semibold">{computedStats.overdue} overdue</span> · </> : null}
              <span className="text-violet-600 font-semibold">{computedStats.tasksToday} tasks</span> today
            </p>
          </div>

          <button
            onClick={() => setShowSearch(true)}
            className="hidden md:flex items-center gap-2 pl-3 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 rounded-xl border border-transparent hover:border-violet-300 hover:bg-white dark:hover:bg-slate-700 transition-all duration-200 text-slate-400 w-56"
          >
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span>Search anything...</span>
            <kbd className="ml-auto text-xs bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
          </button>

          <div className="flex items-center gap-2">
            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={() => { setShowNotif(v => !v); setShowProfile(false); }}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${showNotif ? "bg-violet-100 text-violet-600" : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-violet-100 hover:text-violet-600"}`}
              >
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unread > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white text-xs font-bold rounded-full flex items-center justify-center leading-none">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>
              {showNotif && <NotificationCenter onClose={() => setShowNotif(false)} />}
            </div>

            {/* Profile button */}
            <div className="relative">
              <button
                onClick={() => { setShowProfile(v => !v); setShowNotif(false); }}
                className="flex items-center gap-2.5 ml-1 pl-3 border-l border-slate-200 dark:border-slate-700 hover:opacity-90 transition-opacity"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-tight">{profile.name}</p>
                  <p className="text-xs text-violet-600 font-medium">{profile.plan} Plan</p>
                </div>
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="w-9 h-9 rounded-xl object-cover shadow-md shadow-violet-500/20"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-violet-500/30">
                    {initials}
                  </div>
                )}
              </button>
              {showProfile && <ProfileDropdown onClose={() => setShowProfile(false)} />}
            </div>
          </div>
        </div>
      </header>

      {showSearch && <SearchModal onClose={() => setShowSearch(false)} />}
    </>
  );
}
