import { aiRecommendations } from "../data/dummy";

const insights = [
  { label: "Tasks Auto-Scheduled", value: "14", icon: "📅", color: "from-violet-500 to-purple-600" },
  { label: "Time Saved This Week", value: "3.5 hrs", icon: "⏱", color: "from-emerald-500 to-teal-500" },
  { label: "Risk Alerts Issued", value: "6", icon: "🚨", color: "from-rose-500 to-red-500" },
  { label: "AI Accuracy Rate", value: "94%", icon: "🎯", color: "from-amber-500 to-orange-500" },
];

export default function AIPlanner() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">AI</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800">AI Planner</h2>
            <div className="flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-full">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs text-emerald-600 font-semibold">Active</span>
            </div>
          </div>
          <p className="text-sm text-slate-500 mt-1">AI-powered task scheduling and optimization</p>
        </div>
        <button className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md shadow-violet-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
          Run AI Analysis
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.map((item) => (
          <div key={item.label} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-xl mb-4 shadow-lg`}>
              {item.icon}
            </div>
            <p className="text-3xl font-bold text-slate-800">{item.value}</p>
            <p className="text-sm text-slate-500 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">Active Recommendations</h3>
            <p className="text-xs text-slate-400 mt-0.5">Personalized for your workload today</p>
          </div>
          <span className="text-xs bg-violet-100 text-violet-700 font-semibold px-2.5 py-1 rounded-full">
            {aiRecommendations.length} suggestions
          </span>
        </div>
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {aiRecommendations.map((rec) => (
            <div key={rec.id} className="p-4 rounded-xl border border-slate-100 hover:border-violet-200 hover:shadow-md transition-all duration-200 group bg-gradient-to-br from-white to-slate-50/50">
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-9 h-9 rounded-xl ${rec.iconBg} flex items-center justify-center text-lg flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  {rec.icon}
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md">{rec.type}</span>
                  <p className="text-sm font-semibold text-slate-700 mt-1.5 leading-snug">{rec.title}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">{rec.reason}</p>
              <button className="w-full text-xs font-semibold text-violet-600 hover:text-white bg-violet-50 hover:bg-violet-600 border border-violet-200 hover:border-violet-600 py-2 px-3 rounded-lg transition-all duration-200">
                {rec.action}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-r from-violet-600 to-purple-700 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl">🧠</span>
          <h3 className="text-base font-bold">AI Daily Brief</h3>
        </div>
        <p className="text-violet-100 text-sm leading-relaxed">
          Based on your current workload, you are at <strong className="text-white">moderate risk</strong> of missing the Q3 Report deadline. I recommend starting immediately and delegating the code review to Jordan. Your most productive window is <strong className="text-white">2:00–4:00 PM</strong> based on your historical patterns.
        </p>
        <div className="mt-4 flex gap-2">
          <button className="bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors">
            Apply All Suggestions
          </button>
          <button className="bg-transparent hover:bg-white/10 text-white/80 text-xs font-semibold px-3 py-1.5 rounded-lg border border-white/20 transition-colors">
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
