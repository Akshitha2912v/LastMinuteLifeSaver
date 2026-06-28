import { upcomingDeadlines } from "../data/dummy";

const urgencyConfig = {
  critical: { dot: "bg-rose-500", bar: "bg-rose-500", badge: "bg-rose-100 text-rose-700", label: "Critical" },
  high: { dot: "bg-orange-500", bar: "bg-orange-500", badge: "bg-orange-100 text-orange-700", label: "High" },
  medium: { dot: "bg-amber-500", bar: "bg-amber-500", badge: "bg-amber-100 text-amber-700", label: "Medium" },
  low: { dot: "bg-slate-400", bar: "bg-slate-400", badge: "bg-slate-100 text-slate-600", label: "Low" },
};

export default function UpcomingDeadlines() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800">Upcoming Deadlines</h2>
          <p className="text-xs text-slate-400 mt-0.5">Next 7 days</p>
        </div>
        <button className="text-xs text-violet-600 font-semibold hover:text-violet-700 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors">
          View Calendar
        </button>
      </div>

      <div className="p-4 space-y-2">
        {upcomingDeadlines.map((item) => {
          const config = urgencyConfig[item.urgency as keyof typeof urgencyConfig];
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer"
            >
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${config.dot} ${item.urgency === "critical" ? "ring-3 ring-rose-200" : ""}`} />

              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate group-hover:text-violet-700 transition-colors">
                  {item.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs text-slate-400">{item.date} at {item.time}</span>
                  <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{item.tag}</span>
                </div>
              </div>

              <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${config.badge}`}>
                {config.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
