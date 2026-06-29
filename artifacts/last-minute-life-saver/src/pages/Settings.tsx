import { useState } from "react";
import { useApp } from "../context/AppContext";
import ConfirmDialog from "../components/ConfirmDialog";

function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex-1 pr-4">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-all duration-200 flex-shrink-0 ${checked ? "bg-violet-600" : "bg-slate-200 dark:bg-slate-600"}`}
      >
        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-200 ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2.5">
        <span className="text-lg">{icon}</span>
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">{title}</h2>
      </div>
      <div className="px-5">{children}</div>
    </div>
  );
}

export default function Settings() {
  const { settings, profile, updateSettings, updateProfile, clearAllData, tasks, schedule, notifications, toast } = useApp();
  const [profileDraft, setProfileDraft] = useState({ ...profile });
  const [profileEditing, setProfileEditing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [keyDraft, setKeyDraft] = useState("");
  const [showKey, setShowKey] = useState(false);

  function saveProfile() {
    updateProfile(profileDraft);
    setProfileEditing(false);
  }

  function exportData() {
    const data = { tasks, schedule, notifications, settings, profile, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `last-minute-life-saver-export-${new Date().toISOString().slice(0,10)}.json`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast("Data exported successfully");
  }

  function importData(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string) as { settings?: typeof settings; profile?: typeof profile };
        if (data.settings) updateSettings(data.settings);
        if (data.profile) updateProfile(data.profile);
        toast("Data imported successfully");
      } catch { toast("Invalid file format", "error"); }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  const initials = profile.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage your account, preferences, and data</p>
      </div>

      {/* Profile */}
      <Section title="Profile" icon="👤">
        <div className="py-4">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-violet-500/25">{initials}</div>
            <div>
              <p className="text-base font-bold text-slate-800 dark:text-slate-100">{profile.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{profile.email}</p>
              <span className="text-xs bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full">{profile.plan} Plan</span>
            </div>
            <button onClick={() => { setProfileDraft({ ...profile }); setProfileEditing(v => !v); }} className="ml-auto text-xs font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors">
              {profileEditing ? "Cancel" : "Edit Profile"}
            </button>
          </div>

          {profileEditing && (
            <div className="space-y-3 p-4 bg-slate-50 dark:bg-slate-700/30 rounded-2xl border border-slate-200 dark:border-slate-600">
              {[
                { key: "name" as const, label: "Full Name" },
                { key: "email" as const, label: "Email" },
                { key: "role" as const, label: "Role" },
                { key: "timezone" as const, label: "Timezone" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1">{f.label}</label>
                  <input
                    type="text" value={profileDraft[f.key]}
                    onChange={e => setProfileDraft(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                  />
                </div>
              ))}
              <button onClick={saveProfile} className="w-full text-sm font-bold text-white bg-violet-600 hover:bg-violet-700 py-2.5 rounded-xl transition-all hover:-translate-y-0.5">Save Changes</button>
            </div>
          )}
        </div>
      </Section>

      {/* Appearance */}
      <Section title="Appearance" icon="🎨">
        <div className="py-3">
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-3">Theme</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Light Mode", value: "light" as const, icon: "☀️", desc: "Clean and bright" },
              { label: "Dark Mode", value: "dark" as const, icon: "🌙", desc: "Easy on the eyes" },
            ].map(t => (
              <button
                key={t.value}
                onClick={() => updateSettings({ theme: t.value })}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${settings.theme === t.value ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20" : "border-slate-200 dark:border-slate-600 hover:border-violet-300"}`}
              >
                <span className="text-2xl">{t.icon}</span>
                <div className="text-left">
                  <p className={`text-sm font-bold ${settings.theme === t.value ? "text-violet-700 dark:text-violet-400" : "text-slate-700 dark:text-slate-200"}`}>{t.label}</p>
                  <p className="text-xs text-slate-400">{t.desc}</p>
                </div>
                {settings.theme === t.value && <div className="ml-auto w-5 h-5 rounded-full bg-violet-500 flex items-center justify-center text-white text-xs font-bold">✓</div>}
              </button>
            ))}
          </div>
        </div>
      </Section>

      {/* Notifications */}
      <Section title="Notifications" icon="🔔">
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {[
            { key: "email" as const, label: "Email Notifications", description: "Receive task reminders via email" },
            { key: "push" as const, label: "Push Notifications", description: "Browser push alerts for deadlines" },
            { key: "aiAlerts" as const, label: "AI Alerts", description: "Notifications from AI recommendations" },
            { key: "weeklySummary" as const, label: "Weekly Summary", description: "Weekly productivity report every Monday" },
            { key: "teamActivity" as const, label: "Team Activity", description: "Updates from team task changes" },
          ].map(n => (
            <Toggle
              key={n.key}
              label={n.label}
              description={n.description}
              checked={settings.notifications[n.key]}
              onChange={v => updateSettings({ notifications: { ...settings.notifications, [n.key]: v } })}
            />
          ))}
        </div>
      </Section>

      {/* AI Settings */}
      <Section title="AI Settings" icon="✦">
        <div className="py-4 space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1.5">Gemini API Key</label>
            <p className="text-xs text-slate-400 mb-2">Used by AI Planner. Get a free key at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-violet-600 underline">aistudio.google.com/apikey</a></p>
            <div className="flex gap-2">
              <input
                type={showKey ? "text" : "password"}
                value={keyDraft || settings.ai.apiKey}
                onChange={e => setKeyDraft(e.target.value)}
                placeholder={settings.ai.apiKey ? "••••••••••••••••" : "AIzaSy..."}
                className="flex-1 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30 font-mono"
              />
              <button onClick={() => setShowKey(v => !v)} className="text-slate-400 hover:text-slate-600 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 transition-colors text-sm">{showKey ? "🙈" : "👁"}</button>
              <button
                onClick={() => { if (keyDraft.trim()) { updateSettings({ ai: { ...settings.ai, apiKey: keyDraft.trim() } }); setKeyDraft(""); } }}
                disabled={!keyDraft.trim()}
                className="text-sm font-bold text-white bg-violet-600 hover:bg-violet-700 px-4 py-2.5 rounded-xl transition-colors disabled:opacity-40"
              >Save</button>
            </div>
            {settings.ai.apiKey && <p className="text-xs text-emerald-600 font-medium mt-1">✓ API key is set</p>}
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1.5">Model</label>
            <select
              value={settings.ai.model}
              onChange={e => updateSettings({ ai: { ...settings.ai, model: e.target.value } })}
              className="w-full text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="gemini-2.0-flash">gemini-2.0-flash (Fast, Recommended)</option>
              <option value="gemini-1.5-flash">gemini-1.5-flash</option>
              <option value="gemini-1.5-pro">gemini-1.5-pro (More detailed, slower)</option>
            </select>
          </div>
        </div>
      </Section>

      {/* Data Management */}
      <Section title="Data Management" icon="💾">
        <div className="py-4 space-y-3">
          <div className="grid grid-cols-3 gap-3 text-center text-xs bg-slate-50 dark:bg-slate-700/30 rounded-2xl p-4">
            <div><p className="text-2xl font-bold text-violet-600">{tasks.length}</p><p className="text-slate-500 dark:text-slate-400">Tasks</p></div>
            <div><p className="text-2xl font-bold text-blue-600">{schedule.length}</p><p className="text-slate-500 dark:text-slate-400">Events</p></div>
            <div><p className="text-2xl font-bold text-emerald-600">{notifications.length}</p><p className="text-slate-500 dark:text-slate-400">Notifications</p></div>
          </div>
          <div className="flex gap-3">
            <button onClick={exportData} className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 dark:bg-violet-900/20 dark:hover:bg-violet-900/30 border border-violet-200 dark:border-violet-700 py-2.5 rounded-xl transition-colors">
              <span>⬇</span> Export JSON
            </button>
            <label className="flex-1 flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 py-2.5 rounded-xl transition-colors cursor-pointer">
              <span>⬆</span> Import JSON
              <input type="file" accept=".json" className="hidden" onChange={importData} />
            </label>
          </div>
          <button
            onClick={() => setConfirmClear(true)}
            className="w-full text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/20 dark:hover:bg-rose-900/30 border border-rose-200 dark:border-rose-800 py-2.5 rounded-xl transition-colors"
          >
            🗑 Clear All Data
          </button>
          <p className="text-xs text-slate-400 text-center">All data is stored locally in your browser. Nothing is sent to any server.</p>
        </div>
      </Section>

      {/* About */}
      <Section title="About" icon="ℹ️">
        <div className="py-4 space-y-2">
          {[
            { label: "App Name", value: "Last-Minute Life Saver" },
            { label: "Version", value: "2.0.0" },
            { label: "Storage", value: "localStorage (browser)" },
            { label: "AI Provider", value: "Google Gemini (optional)" },
          ].map(item => (
            <div key={item.label} className="flex justify-between items-center py-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400">{item.label}</span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{item.value}</span>
            </div>
          ))}
        </div>
      </Section>

      {confirmClear && (
        <ConfirmDialog
          title="Clear All Data?"
          message="This will permanently delete all tasks, schedule items, and settings. This cannot be undone."
          confirmLabel="Yes, Clear Everything"
          cancelLabel="Keep my data"
          danger
          onConfirm={() => { clearAllData(); setConfirmClear(false); }}
          onCancel={() => setConfirmClear(false)}
        />
      )}
    </div>
  );
}
