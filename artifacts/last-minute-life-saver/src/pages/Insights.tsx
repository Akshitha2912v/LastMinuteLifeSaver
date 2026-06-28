const weekData = [
  { day: "Mon", tasks: 10, completed: 9 },
  { day: "Tue", tasks: 8, completed: 6 },
  { day: "Wed", tasks: 14, completed: 11 },
  { day: "Thu", tasks: 7, completed: 7 },
  { day: "Fri", tasks: 12, completed: 8 },
  { day: "Sat", tasks: 4, completed: 4 },
  { day: "Sun", tasks: 2, completed: 2 },
];

const kpis = [
  { label: "Avg. Tasks/Day", value: "8.1", change: "+12%", up: true, icon: "📊" },
  { label: "On-Time Completion", value: "82%", change: "+5%", up: true, icon: "⏰" },
  { label: "Avg. Productivity", value: "87%", change: "+3%", up: true, icon: "⚡" },
  { label: "Tasks Overdue (Avg)", value: "1.4", change: "-0.8", up: false, icon: "⚠️" },
];

const categories = [
  { label: "Engineering", count: 18, color: "bg-violet-500", pct: 36 },
  { label: "Business", count: 12, color: "bg-blue-500", pct: 24 },
  { label: "Finance", count: 8, color: "bg-emerald-500", pct: 16 },
  { label: "Product", count: 7, color: "bg-amber-500", pct: 14 },
  { label: "Other", count: 5, color: "bg-slate-400", pct: 10 },
];

const maxTasks = Math.max(...weekData.map((d) => d.tasks));

export default function Insights() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Insights</h2>
          <p className="text-sm text-slate-500 mt-0.5">Your productivity analytics — last 7 days</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/30 shadow-sm">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>This month</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{kpi.icon}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${kpi.up ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                {kpi.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
            <p className="text-xs text-slate-500 mt-1">{kpi.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-800">Task Volume & Completion</h3>
            <p className="text-xs text-slate-400 mt-0.5">Daily breakdown this week</p>
          </div>
          <div className="p-5">
            <div className="flex items-end gap-3 h-40">
              {weekData.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col items-center gap-0.5 justify-end" style={{ height: "120px" }}>
                    <div
                      className="w-full bg-violet-100 rounded-t-lg relative overflow-hidden"
                      style={{ height: `${(d.tasks / maxTasks) * 100}%` }}
                    >
                      <div
                        className="absolute bottom-0 w-full bg-gradient-to-t from-violet-600 to-violet-500 rounded-t-lg"
                        style={{ height: `${(d.completed / d.tasks) * 100}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-slate-500">{d.day}</p>
                  <p className="text-xs text-slate-400">{d.completed}/{d.tasks}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-violet-500" />
                <span className="text-xs text-slate-500">Completed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded bg-violet-100" />
                <span className="text-xs text-slate-500">Total tasks</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-800">By Category</h3>
            <p className="text-xs text-slate-400 mt-0.5">Task distribution</p>
          </div>
          <div className="p-5 space-y-4">
            {categories.map((cat) => (
              <div key={cat.label}>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-sm font-medium text-slate-600">{cat.label}</span>
                  <span className="text-xs font-bold text-slate-500">{cat.count} tasks</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${cat.color} transition-all duration-700`}
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{cat.pct}% of total</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
