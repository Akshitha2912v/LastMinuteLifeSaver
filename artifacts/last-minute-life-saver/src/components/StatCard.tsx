import { useNavigate } from "react-router-dom";

interface StatCardProps {
  label: string; value: string | number; change: string; trend: string;
  icon: string; gradient: string; bg: string; text: string; to?: string;
}

export default function StatCard({ label, value, change, trend, icon, gradient, bg, to }: StatCardProps) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => to && navigate(to)}
      className={`bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 group ${to ? "cursor-pointer" : ""}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300`}>{icon}</div>
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${trend === "up" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
          <span>{trend === "up" ? "↑" : "↓"}</span>
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">{value}</p>
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-1">{label}</p>
      <p className="text-xs text-slate-400 mt-0.5">{change}</p>
      <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${gradient} opacity-60`} />
    </div>
  );
}
