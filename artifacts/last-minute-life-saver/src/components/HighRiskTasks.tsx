import { highRiskTasks } from "../data/dummy";

export default function HighRiskTasks() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
          <h2 className="text-base font-bold text-slate-800">High Risk Tasks</h2>
        </div>
        <span className="text-xs bg-rose-50 text-rose-600 font-semibold px-2.5 py-1 rounded-full">
          {highRiskTasks.length} items
        </span>
      </div>

      <div className="p-4 space-y-3">
        {highRiskTasks.map((task) => (
          <div
            key={task.id}
            className="p-3.5 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${task.riskDot}`} />
                <p className="text-sm font-semibold text-slate-700 truncate">{task.title}</p>
              </div>
              <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${task.riskColor}`}>
                {task.risk}
              </span>
            </div>

            <div className="flex items-center gap-3 mb-2.5 text-xs text-slate-500">
              <span>⏰ {task.due}</span>
              <span>👤 {task.owner}</span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-400">Progress</span>
                <span className="text-xs font-bold text-slate-600">{task.progress}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5">
                <div
                  className={`h-1.5 rounded-full transition-all duration-500 ${task.progressColor}`}
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
