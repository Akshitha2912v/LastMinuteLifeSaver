import { useState } from "react";

const allTasks = [
  { id: 1, title: "Submit Q3 Financial Report", priority: "Critical", status: "In Progress", due: "Today, 5:00 PM", tag: "Finance", progress: 40 },
  { id: 2, title: "Deploy Hotfix to Production", priority: "High", status: "In Progress", due: "Today, 3:00 PM", tag: "Engineering", progress: 65 },
  { id: 3, title: "Prepare Investor Pitch Deck", priority: "High", status: "In Progress", due: "Tomorrow, 9:00 AM", tag: "Business", progress: 30 },
  { id: 4, title: "Resolve Customer Escalation #4821", priority: "Medium", status: "In Progress", due: "Tomorrow, 2:00 PM", tag: "Support", progress: 55 },
  { id: 5, title: "Team Standup Notes", priority: "Low", status: "Done", due: "Today, 9:00 AM", tag: "Team", progress: 100 },
  { id: 6, title: "Product Roadmap Review", priority: "Medium", status: "Done", due: "Today, 10:30 AM", tag: "Product", progress: 100 },
  { id: 7, title: "Sprint Retrospective Notes", priority: "Medium", status: "Todo", due: "Jun 30, 12:00 PM", tag: "Product", progress: 0 },
  { id: 8, title: "GDPR Compliance Review", priority: "High", status: "Todo", due: "Jul 1, EOD", tag: "Legal", progress: 0 },
  { id: 9, title: "Annual Performance Reviews", priority: "Medium", status: "Todo", due: "Jul 5, EOD", tag: "HR", progress: 0 },
  { id: 10, title: "Update API Documentation", priority: "Low", status: "Todo", due: "Jul 3, EOD", tag: "Engineering", progress: 0 },
];

const priorityConfig: Record<string, string> = {
  Critical: "bg-rose-100 text-rose-700",
  High: "bg-orange-100 text-orange-700",
  Medium: "bg-amber-100 text-amber-700",
  Low: "bg-slate-100 text-slate-600",
};

const statusConfig: Record<string, string> = {
  Done: "bg-emerald-100 text-emerald-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Todo: "bg-slate-100 text-slate-600",
};

type FilterType = "All" | "Todo" | "In Progress" | "Done";

export default function Tasks() {
  const [filter, setFilter] = useState<FilterType>("All");
  const [search, setSearch] = useState("");

  const filtered = allTasks.filter((t) => {
    const matchesFilter = filter === "All" || t.status === filter;
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const counts = {
    All: allTasks.length,
    Todo: allTasks.filter((t) => t.status === "Todo").length,
    "In Progress": allTasks.filter((t) => t.status === "In Progress").length,
    Done: allTasks.filter((t) => t.status === "Done").length,
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Tasks</h2>
          <p className="text-sm text-slate-500 mt-0.5">{allTasks.length} total tasks</p>
        </div>
        <button className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md shadow-violet-500/25 hover:shadow-lg hover:shadow-violet-500/30 hover:-translate-y-0.5 transition-all duration-200">
          + New Task
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-slate-100 rounded-xl p-1 gap-1">
            {(["All", "Todo", "In Progress", "Done"] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                  filter === f
                    ? "bg-white text-violet-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {f}
                <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${filter === f ? "bg-violet-100 text-violet-600" : "bg-slate-200 text-slate-500"}`}>
                  {counts[f]}
                </span>
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-xs">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-300 transition-all"
            />
          </div>
        </div>

        <div className="space-y-2">
          {filtered.map((task) => (
            <div key={task.id} className="flex items-center gap-4 p-3.5 rounded-xl border border-slate-100 hover:border-violet-200 hover:shadow-sm transition-all duration-200 group">
              <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${task.status === "Done" ? "bg-emerald-500 border-emerald-500" : "border-slate-300 group-hover:border-violet-400"}`}>
                {task.status === "Done" && <span className="text-white text-xs">✓</span>}
              </div>

              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${task.status === "Done" ? "line-through text-slate-400" : "text-slate-700"}`}>
                  {task.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-400">⏰ {task.due}</span>
                  <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{task.tag}</span>
                </div>
              </div>

              {task.status === "In Progress" && (
                <div className="hidden sm:block w-20">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-slate-400">{task.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1">
                    <div className="bg-violet-500 h-1 rounded-full" style={{ width: `${task.progress}%` }} />
                  </div>
                </div>
              )}

              <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${priorityConfig[task.priority]}`}>
                {task.priority}
              </span>
              <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${statusConfig[task.status]}`}>
                {task.status}
              </span>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-10 text-slate-400">
              <p className="text-3xl mb-2">📭</p>
              <p className="text-sm font-medium">No tasks found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
