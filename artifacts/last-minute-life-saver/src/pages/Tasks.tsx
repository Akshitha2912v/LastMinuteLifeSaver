import { useState, useMemo } from "react";
import TaskModal, { Task, TaskFormData, Subtask } from "../components/TaskModal";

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

const progressBarColor: Record<string, string> = {
  Critical: "bg-rose-500",
  High: "bg-orange-500",
  Medium: "bg-amber-500",
  Low: "bg-slate-400",
};

let nextId = 100;

const initialTasks: Task[] = [
  {
    id: 1, title: "Submit Q3 Financial Report", description: "Compile and review all Q3 financial data before submission.", priority: "Critical", status: "In Progress", due: "2026-06-28T17:00", tag: "Finance", estimatedTime: "3 hours",
    subtasks: [
      { id: 1, title: "Compile revenue data", done: true },
      { id: 2, title: "Review expense reports", done: false },
      { id: 3, title: "Draft executive summary", done: false },
      { id: 4, title: "Get sign-off from CFO", done: false },
      { id: 5, title: "Submit to portal", done: false },
    ],
  },
  {
    id: 2, title: "Deploy Hotfix to Production", description: "Critical bug fix for authentication module needs to be deployed.", priority: "High", status: "In Progress", due: "2026-06-28T15:00", tag: "Engineering", estimatedTime: "1.5 hours",
    subtasks: [
      { id: 1, title: "Run test suite", done: true },
      { id: 2, title: "Code review approval", done: true },
      { id: 3, title: "Stage deployment", done: true },
      { id: 4, title: "Monitor post-deploy metrics", done: false },
      { id: 5, title: "Update status page", done: false },
    ],
  },
  {
    id: 3, title: "Prepare Investor Pitch Deck", description: "Version 2 of pitch deck for Series A round.", priority: "High", status: "In Progress", due: "2026-06-29T09:00", tag: "Business", estimatedTime: "4 hours",
    subtasks: [
      { id: 1, title: "Market analysis slides", done: true },
      { id: 2, title: "Financial projections", done: false },
      { id: 3, title: "Team & product overview", done: false },
      { id: 4, title: "Design review", done: false },
    ],
  },
  {
    id: 4, title: "Resolve Customer Escalation #4821", description: "Enterprise client reporting data sync issues for the past 48 hours.", priority: "Medium", status: "In Progress", due: "2026-06-29T14:00", tag: "Support", estimatedTime: "2 hours",
    subtasks: [
      { id: 1, title: "Reproduce the issue", done: true },
      { id: 2, title: "Identify root cause", done: true },
      { id: 3, title: "Apply fix", done: false },
      { id: 4, title: "Notify customer", done: false },
    ],
  },
  {
    id: 5, title: "Team Standup Notes", description: "Document key decisions and action items from standup.", priority: "Low", status: "Done", due: "2026-06-28T09:00", tag: "Team", estimatedTime: "15 min",
    subtasks: [
      { id: 1, title: "Write notes", done: true },
      { id: 2, title: "Share in Slack", done: true },
    ],
  },
  {
    id: 6, title: "Product Roadmap Review", description: "Quarterly review of product roadmap with stakeholders.", priority: "Medium", status: "Done", due: "2026-06-28T10:30", tag: "Product", estimatedTime: "1 hour",
    subtasks: [
      { id: 1, title: "Prepare agenda", done: true },
      { id: 2, title: "Present roadmap", done: true },
      { id: 3, title: "Capture feedback", done: true },
    ],
  },
  {
    id: 7, title: "Sprint Retrospective Notes", description: "Document retrospective outcomes for sprint 24.", priority: "Medium", status: "Todo", due: "2026-06-30T12:00", tag: "Product", estimatedTime: "30 min",
    subtasks: [
      { id: 1, title: "Collect team feedback", done: false },
      { id: 2, title: "Summarize action items", done: false },
    ],
  },
  {
    id: 8, title: "GDPR Compliance Review", description: "Annual review of data processing practices and documentation.", priority: "High", status: "Todo", due: "2026-07-01T17:00", tag: "Legal", estimatedTime: "5 hours",
    subtasks: [
      { id: 1, title: "Audit data flows", done: false },
      { id: 2, title: "Update privacy policy", done: false },
      { id: 3, title: "Legal sign-off", done: false },
    ],
  },
  {
    id: 9, title: "Annual Performance Reviews", description: "Complete evaluations for Q2–Q3 for direct reports.", priority: "Medium", status: "Todo", due: "2026-07-05T17:00", tag: "HR", estimatedTime: "6 hours",
    subtasks: [
      { id: 1, title: "Draft evaluations", done: false },
      { id: 2, title: "Schedule 1-on-1s", done: false },
      { id: 3, title: "Submit to HR system", done: false },
    ],
  },
  {
    id: 10, title: "Update API Documentation", description: "Refresh documentation for v2 endpoints.", priority: "Low", status: "Todo", due: "2026-07-03T17:00", tag: "Engineering", estimatedTime: "2 hours",
    subtasks: [
      { id: 1, title: "Review changed endpoints", done: false },
      { id: 2, title: "Update Swagger spec", done: false },
    ],
  },
];

type FilterType = "All" | "Todo" | "In Progress" | "Done";

function getProgress(task: Task): number {
  if (task.subtasks.length === 0) return task.status === "Done" ? 100 : 0;
  return Math.round((task.subtasks.filter((s) => s.done).length / task.subtasks.length) * 100);
}

function formatDue(due: string): string {
  if (!due) return "—";
  const d = new Date(due);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const taskDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((taskDay.getTime() - today.getTime()) / 86400000);
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (diff === 0) return `Today, ${time}`;
  if (diff === 1) return `Tomorrow, ${time}`;
  if (diff === -1) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + `, ${time}`;
}

interface TaskRowProps {
  task: Task;
  onToggle: (id: number) => void;
  onToggleSubtask: (taskId: number, subtaskId: number) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

function TaskRow({ task, onToggle, onToggleSubtask, onEdit, onDelete }: TaskRowProps) {
  const [expanded, setExpanded] = useState(false);
  const progress = getProgress(task);
  const isOverdue = task.status !== "Done" && task.due && new Date(task.due) < new Date();

  return (
    <div className={`border rounded-xl transition-all duration-200 ${task.status === "Done" ? "border-slate-100 bg-slate-50/50" : "border-slate-100 bg-white hover:border-violet-200 hover:shadow-sm"}`}>
      <div className="flex items-center gap-3 p-3.5">
        <button
          onClick={() => onToggle(task.id)}
          className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-300 ${
            task.status === "Done"
              ? "bg-emerald-500 border-emerald-500 shadow-sm shadow-emerald-200"
              : "border-slate-300 hover:border-violet-400 hover:bg-violet-50"
          }`}
        >
          {task.status === "Done" && <span className="text-white text-xs font-bold">✓</span>}
        </button>

        <div className="flex-1 min-w-0" onClick={() => setExpanded(!expanded)} style={{ cursor: "pointer" }}>
          <div className="flex items-center gap-2 flex-wrap">
            <p className={`text-sm font-semibold ${task.status === "Done" ? "line-through text-slate-400" : "text-slate-700"}`}>
              {task.title}
            </p>
            {isOverdue && task.status !== "Done" && (
              <span className="text-xs bg-rose-100 text-rose-600 font-bold px-1.5 py-0.5 rounded-full">Overdue</span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-xs ${isOverdue && task.status !== "Done" ? "text-rose-500 font-semibold" : "text-slate-400"}`}>
              ⏰ {formatDue(task.due)}
            </span>
            {task.estimatedTime && <span className="text-xs text-slate-400">· ⏱ {task.estimatedTime}</span>}
            <span className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{task.tag}</span>
          </div>
        </div>

        {task.subtasks.length > 0 && (
          <div className="hidden sm:flex flex-col items-end gap-1 w-20 flex-shrink-0">
            <div className="flex justify-between w-full">
              <span className="text-xs text-slate-400">{task.subtasks.filter(s => s.done).length}/{task.subtasks.length}</span>
              <span className="text-xs font-bold text-slate-600">{progress}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  task.status === "Done" ? "bg-emerald-500" : progressBarColor[task.priority]
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full ${priorityConfig[task.priority]}`}>
          {task.priority}
        </span>
        <span className={`flex-shrink-0 text-xs font-bold px-2 py-0.5 rounded-full hidden sm:inline-flex ${statusConfig[task.status]}`}>
          {task.status}
        </span>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="w-7 h-7 rounded-lg hover:bg-violet-50 hover:text-violet-600 flex items-center justify-center text-slate-400 transition-colors text-sm"
            title="Edit"
          >
            ✎
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="w-7 h-7 rounded-lg hover:bg-rose-50 hover:text-rose-500 flex items-center justify-center text-slate-400 transition-colors text-sm"
            title="Delete"
          >
            ✕
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className={`w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-all ${expanded ? "rotate-180" : ""}`}
            title="Expand"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-slate-100 mt-0.5">
          {task.description && (
            <p className="text-xs text-slate-500 mt-3 mb-3 leading-relaxed bg-slate-50 rounded-lg px-3 py-2">
              {task.description}
            </p>
          )}
          {task.subtasks.length > 0 && (
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 mt-2">
                Subtasks · {task.subtasks.filter(s => s.done).length}/{task.subtasks.length} done
              </p>
              <div className="space-y-1.5">
                {task.subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center gap-2.5 cursor-pointer group"
                    onClick={() => onToggleSubtask(task.id, sub.id)}
                  >
                    <div className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-all duration-200 ${
                      sub.done ? "bg-emerald-500 border-emerald-500" : "border-slate-300 group-hover:border-violet-400"
                    }`}>
                      {sub.done && <span className="text-white text-xs leading-none">✓</span>}
                    </div>
                    <span className={`text-xs ${sub.done ? "line-through text-slate-400" : "text-slate-600 group-hover:text-violet-700"} transition-colors`}>
                      {sub.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [filter, setFilter] = useState<FilterType>("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ open: boolean; mode: "add" | "edit"; task?: Task }>({ open: false, mode: "add" });

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      const matchesFilter = filter === "All" || t.status === filter;
      const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  const counts = useMemo(() => ({
    All: tasks.length,
    Todo: tasks.filter((t) => t.status === "Todo").length,
    "In Progress": tasks.filter((t) => t.status === "In Progress").length,
    Done: tasks.filter((t) => t.status === "Done").length,
  }), [tasks]);

  function toggleTask(id: number) {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== id) return t;
      const newStatus = t.status === "Done" ? "Todo" : "Done";
      const updatedSubtasks = newStatus === "Done"
        ? t.subtasks.map((s) => ({ ...s, done: true }))
        : t.subtasks.map((s) => ({ ...s, done: false }));
      return { ...t, status: newStatus, subtasks: updatedSubtasks };
    }));
  }

  function toggleSubtask(taskId: number, subtaskId: number) {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== taskId) return t;
      const updatedSubtasks = t.subtasks.map((s) =>
        s.id === subtaskId ? { ...s, done: !s.done } : s
      );
      const doneCount = updatedSubtasks.filter((s) => s.done).length;
      const total = updatedSubtasks.length;
      let newStatus: Task["status"] = t.status;
      if (doneCount === total && total > 0) newStatus = "Done";
      else if (doneCount > 0) newStatus = "In Progress";
      else newStatus = "Todo";
      return { ...t, subtasks: updatedSubtasks, status: newStatus };
    }));
  }

  function handleSave(data: TaskFormData) {
    if (modal.mode === "add") {
      const newTask: Task = {
        id: nextId++,
        ...data,
        status: "Todo",
        subtasks: [],
      };
      setTasks((prev) => [newTask, ...prev]);
    } else if (modal.task) {
      setTasks((prev) => prev.map((t) =>
        t.id === modal.task!.id ? { ...t, ...data } : t
      ));
    }
    setModal({ open: false, mode: "add" });
  }

  function handleDelete(id: number) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  const completedPct = tasks.length > 0
    ? Math.round((counts.Done / tasks.length) * 100)
    : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Tasks</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {counts.Done} of {tasks.length} completed · {completedPct}% done
          </p>
        </div>
        <button
          onClick={() => setModal({ open: true, mode: "add" })}
          className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md shadow-violet-500/25 hover:shadow-lg hover:shadow-violet-500/30 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-1.5"
        >
          <span className="text-base leading-none">+</span> New Task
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
                  filter === f ? "bg-white text-violet-700 shadow-sm" : "text-slate-500 hover:text-slate-700"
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
              className="pl-9 pr-8 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-300 transition-all text-slate-700 placeholder-slate-400"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm">
                ×
              </button>
            )}
          </div>

          <div className="ml-auto hidden sm:flex items-center gap-2">
            <div className="w-28 bg-slate-100 rounded-full h-2">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-500" style={{ width: `${completedPct}%` }} />
            </div>
            <span className="text-xs font-bold text-emerald-600">{completedPct}%</span>
          </div>
        </div>

        <div className="space-y-2">
          {filtered.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggle={toggleTask}
              onToggleSubtask={toggleSubtask}
              onEdit={(t) => setModal({ open: true, mode: "edit", task: t })}
              onDelete={handleDelete}
            />
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12 text-slate-400">
              <p className="text-3xl mb-2">{search ? "🔍" : "📭"}</p>
              <p className="text-sm font-medium">{search ? `No tasks matching "${search}"` : "No tasks here"}</p>
              {!search && (
                <button
                  onClick={() => setModal({ open: true, mode: "add" })}
                  className="mt-3 text-xs text-violet-600 font-semibold hover:underline"
                >
                  + Create your first task
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <button
        onClick={() => setModal({ open: true, mode: "add" })}
        className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-br from-violet-600 to-purple-600 text-white rounded-2xl shadow-xl shadow-violet-500/40 hover:shadow-2xl hover:shadow-violet-500/50 hover:scale-110 active:scale-95 transition-all duration-200 flex items-center justify-center text-2xl font-light z-30"
        title="New Task"
      >
        +
      </button>

      {modal.open && (
        <TaskModal
          mode={modal.mode}
          task={modal.task}
          onSave={handleSave}
          onClose={() => setModal({ open: false, mode: "add" })}
        />
      )}
    </div>
  );
}
