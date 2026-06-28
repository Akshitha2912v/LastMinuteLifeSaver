import { aiRecommendations } from "../data/dummy";

export default function AIRecommendations() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">AI</span>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800">AI Recommendations</h2>
            <p className="text-xs text-slate-400">Personalized suggestions</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-xs text-slate-500 font-medium">Live</span>
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {aiRecommendations.map((rec) => (
          <div
            key={rec.id}
            className="p-4 rounded-xl border border-slate-100 hover:border-violet-200 hover:shadow-md transition-all duration-200 group bg-gradient-to-br from-white to-slate-50/50"
          >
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
  );
}
