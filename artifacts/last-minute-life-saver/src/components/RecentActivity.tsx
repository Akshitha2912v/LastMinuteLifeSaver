import { recentActivity } from "../data/dummy";

const typeIcon: Record<string, string> = {
  complete: "✓",
  ai: "✦",
  comment: "💬",
  create: "+",
  update: "↻",
};

const typeColor: Record<string, string> = {
  complete: "text-emerald-600 bg-emerald-50",
  ai: "text-violet-600 bg-violet-50",
  comment: "text-blue-600 bg-blue-50",
  create: "text-slate-600 bg-slate-100",
  update: "text-amber-600 bg-amber-50",
};

export default function RecentActivity() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800">Recent Activity</h2>
          <p className="text-xs text-slate-400 mt-0.5">Live feed</p>
        </div>
        <button className="text-xs text-violet-600 font-semibold hover:text-violet-700 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors">
          View All
        </button>
      </div>

      <div className="p-4 space-y-3">
        {recentActivity.map((activity, index) => (
          <div key={activity.id} className="flex items-start gap-3">
            <div className="relative flex-shrink-0">
              <div className={`w-8 h-8 rounded-full ${activity.avatarColor} flex items-center justify-center text-white text-xs font-bold`}>
                {activity.avatar}
              </div>
              <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold ${typeColor[activity.type]}`}>
                {typeIcon[activity.type]}
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-600 leading-snug">
                <span className="font-semibold text-slate-800">{activity.actor}</span>
                {" "}{activity.action}{" "}
                <span className="font-medium text-violet-700">{activity.target}</span>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{activity.time}</p>
            </div>

            {index < recentActivity.length - 1 && (
              <div className="absolute left-9 mt-8 w-px h-3 bg-slate-100 hidden" />
            )}
          </div>
        ))}
      </div>

      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50">
        <button className="w-full text-xs text-slate-500 hover:text-violet-600 font-medium transition-colors text-center">
          Load more activity →
        </button>
      </div>
    </div>
  );
}
