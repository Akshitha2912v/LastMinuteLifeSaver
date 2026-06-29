import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import ConfirmDialog from "./ConfirmDialog";
import EditProfileModal from "./EditProfileModal";

interface Props { onClose: () => void; }

export default function ProfileDropdown({ onClose }: Props) {
  const { profile, settings, updateSettings, toast } = useApp();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const initials = profile.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  function handleSignOut() {
    logout();
    toast("Signed out successfully", "info");
    navigate("/login", { replace: true });
    onClose();
  }

  function handleThemeToggle() {
    const next = settings.theme === "dark" ? "light" : "dark";
    updateSettings({ theme: next });
    toast(`${next === "dark" ? "Dark" : "Light"} mode enabled`, "info");
    onClose();
  }

  return (
    <>
      <div
        ref={ref}
        className="absolute right-0 top-12 w-60 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden"
      >
        {/* Profile header */}
        <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-3">
            {profile.avatar ? (
              <img src={profile.avatar} alt="avatar" className="w-10 h-10 rounded-xl object-cover flex-shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{profile.name}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{profile.email}</p>
              <p className="text-xs text-violet-600 font-medium">{profile.plan} Plan</p>
            </div>
          </div>
        </div>

        <div className="py-1.5">
          {/* Edit Profile */}
          <button
            onClick={() => { setShowEditProfile(true); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-violet-700 dark:hover:text-violet-400 transition-colors text-left"
          >
            <span>👤</span> Edit Profile
          </button>

          {/* Settings */}
          <button
            onClick={() => { navigate("/settings"); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-violet-700 dark:hover:text-violet-400 transition-colors text-left"
          >
            <span>⚙</span> Settings
          </button>

          {/* Analytics */}
          <button
            onClick={() => { navigate("/insights"); onClose(); }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-violet-700 dark:hover:text-violet-400 transition-colors text-left"
          >
            <span>📊</span> Analytics
          </button>

          <div className="border-t border-slate-100 dark:border-slate-700 mt-1 pt-1">
            {/* Theme toggle */}
            <button
              onClick={handleThemeToggle}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-left"
            >
              <span>{settings.theme === "dark" ? "☀️" : "🌙"}</span>
              {settings.theme === "dark" ? "Light Mode" : "Dark Mode"}
            </button>

            {/* Sign Out */}
            <button
              onClick={() => setConfirmLogout(true)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors text-left"
            >
              <span>🚪</span> Sign Out
            </button>
          </div>
        </div>
      </div>

      {confirmLogout && (
        <ConfirmDialog
          title="Sign Out?"
          message="You'll be redirected to the login page. Your tasks and data are safe and won't be deleted."
          confirmLabel="Sign Out"
          cancelLabel="Stay"
          danger
          onConfirm={handleSignOut}
          onCancel={() => setConfirmLogout(false)}
        />
      )}

      {showEditProfile && <EditProfileModal onClose={() => setShowEditProfile(false)} />}
    </>
  );
}
