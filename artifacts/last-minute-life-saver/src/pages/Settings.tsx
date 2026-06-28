import { useState } from "react";

type ToggleProps = { label: string; description: string; defaultOn?: boolean };

function Toggle({ label, description, defaultOn = false }: ToggleProps) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-slate-100 last:border-0">
      <div>
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => setOn(!on)}
        className={`w-11 h-6 rounded-full transition-all duration-300 relative flex-shrink-0 ${on ? "bg-violet-600" : "bg-slate-200"}`}
      >
        <div className={`w-4 h-4 bg-white rounded-full shadow absolute top-1 transition-all duration-300 ${on ? "left-6" : "left-1"}`} />
      </button>
    </div>
  );
}

export default function Settings() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Settings</h2>
        <p className="text-sm text-slate-500 mt-0.5">Manage your account and preferences</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-800">Profile</h3>
        </div>
        <div className="p-5">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-violet-500/30">
              JS
            </div>
            <div>
              <p className="font-bold text-slate-800">Jordan Smith</p>
              <p className="text-sm text-slate-500">jordan@lastminutelifesaver.com</p>
              <span className="text-xs bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full">Pro Plan</span>
            </div>
            <button className="ml-auto text-xs text-violet-600 font-semibold bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors">
              Edit Profile
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Full Name", value: "Jordan Smith" },
              { label: "Email", value: "jordan@lastminutelifesaver.com" },
              { label: "Role", value: "Product Manager" },
              { label: "Timezone", value: "UTC-5 (EST)" },
            ].map((f) => (
              <div key={f.label}>
                <label className="text-xs font-semibold text-slate-500 block mb-1">{f.label}</label>
                <input
                  type="text"
                  defaultValue={f.value}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-300 transition-all"
                />
              </div>
            ))}
          </div>
          <button className="mt-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md shadow-violet-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
            Save Changes
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-800">Notifications</h3>
        </div>
        <div className="px-5">
          <Toggle label="Email Notifications" description="Get email updates for task deadlines and alerts" defaultOn />
          <Toggle label="Push Notifications" description="Browser push notifications for real-time updates" defaultOn />
          <Toggle label="AI Planner Alerts" description="Let AI notify you when tasks are at risk" defaultOn />
          <Toggle label="Weekly Summary" description="Receive a weekly productivity summary every Monday" />
          <Toggle label="Team Activity" description="Notifications when teammates update shared tasks" defaultOn />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-800">Appearance</h3>
        </div>
        <div className="px-5">
          <Toggle label="Dark Mode" description="Switch to a dark color scheme" />
          <Toggle label="Compact View" description="Show more tasks in less space" />
          <Toggle label="Animations" description="Enable smooth transitions and animations" defaultOn />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-800">Danger Zone</h3>
        </div>
        <div className="p-5 flex flex-col sm:flex-row gap-3">
          <button className="text-sm font-semibold text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-4 py-2 rounded-xl transition-colors">
            Export All Data
          </button>
          <button className="text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-4 py-2 rounded-xl transition-colors">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
