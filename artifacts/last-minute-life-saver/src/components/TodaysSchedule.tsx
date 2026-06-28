import { schedule } from "../data/dummy";

export default function TodaysSchedule() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800">Today's Schedule</h2>
          <p className="text-xs text-slate-400 mt-0.5">{schedule.length} events scheduled</p>
        </div>
        <button className="text-xs text-violet-600 font-semibold hover:text-violet-700 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors">
          View All
        </button>
      </div>

      <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
        {schedule.map((item) => (
          <div
            key={item.id}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
              item.active
                ? "bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200 shadow-sm"
                : item.done
                ? "opacity-50"
                : "hover:bg-slate-50"
            }`}
          >
            <div className="flex-shrink-0 text-right w-12">
              <p className={`text-xs font-bold ${item.active ? "text-violet-600" : "text-slate-500"}`}>
                {item.time}
              </p>
              <p className="text-xs text-slate-400">{item.duration}</p>
            </div>

            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
              item.done ? "bg-emerald-400" : item.active ? "bg-violet-500 ring-3 ring-violet-200" : "bg-slate-300"
            }`} />

            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold truncate ${
                item.done ? "line-through text-slate-400" : "text-slate-700"
              }`}>
                {item.title}
              </p>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${item.tagColor}`}>
                {item.tag}
              </span>
            </div>

            {item.active && (
              <span className="flex-shrink-0 text-xs bg-violet-600 text-white px-2 py-0.5 rounded-full font-medium animate-pulse">
                Now
              </span>
            )}
            {item.done && (
              <span className="flex-shrink-0 text-emerald-500 text-sm">✓</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
