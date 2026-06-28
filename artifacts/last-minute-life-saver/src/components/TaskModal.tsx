import { useState, useEffect } from "react";

export interface Subtask {
  id: number;
  title: string;
  done: boolean;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  status: "Todo" | "In Progress" | "Done";
  due: string;
  tag: string;
  estimatedTime: string;
  subtasks: Subtask[];
}

type TaskFormData = Omit<Task, "id" | "status" | "subtasks">;

interface TaskModalProps {
  mode: "add" | "edit";
  task?: Task;
  onSave: (data: TaskFormData) => void;
  onClose: () => void;
}

const PRIORITIES = ["Critical", "High", "Medium", "Low"] as const;
const CATEGORIES = ["Engineering", "Finance", "Business", "Support", "Team", "Product", "Legal", "HR", "Design", "Marketing"];

const priorityColors: Record<string, string> = {
  Critical: "text-rose-600 bg-rose-50 border-rose-200",
  High: "text-orange-600 bg-orange-50 border-orange-200",
  Medium: "text-amber-600 bg-amber-50 border-amber-200",
  Low: "text-slate-600 bg-slate-50 border-slate-200",
};

export default function TaskModal({ mode, task, onSave, onClose }: TaskModalProps) {
  const [form, setForm] = useState<TaskFormData>({
    title: task?.title ?? "",
    description: task?.description ?? "",
    priority: task?.priority ?? "Medium",
    tag: task?.tag ?? "Engineering",
    due: task?.due ?? "",
    estimatedTime: task?.estimatedTime ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof TaskFormData, string>>>({});

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function validate(): boolean {
    const next: typeof errors = {};
    if (!form.title.trim()) next.title = "Title is required";
    if (!form.due) next.due = "Due date is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (validate()) onSave(form);
  }

  function set<K extends keyof TaskFormData>(key: K, value: TaskFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-[fadeIn_0.2s_ease]">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <span className="text-white text-sm">{mode === "add" ? "+" : "✎"}</span>
            </div>
            <h2 className="text-base font-bold text-slate-800">
              {mode === "add" ? "Create New Task" : "Edit Task"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors text-lg font-light"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1.5">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. Submit Q3 Financial Report"
              autoFocus
              className={`w-full text-sm bg-slate-50 border rounded-xl px-3.5 py-2.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:bg-white transition-all ${errors.title ? "border-rose-300 bg-rose-50/30" : "border-slate-200 focus:border-violet-300"}`}
            />
            {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Add more context or notes..."
              rows={3}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-300 focus:bg-white transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">Priority</label>
              <div className="grid grid-cols-2 gap-1.5">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => set("priority", p)}
                    className={`text-xs font-bold px-2 py-2 rounded-lg border transition-all ${
                      form.priority === p
                        ? priorityColors[p] + " ring-2 ring-offset-1 " + (p === "Critical" ? "ring-rose-400" : p === "High" ? "ring-orange-400" : p === "Medium" ? "ring-amber-400" : "ring-slate-400")
                        : "text-slate-500 bg-white border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">Category</label>
              <select
                value={form.tag}
                onChange={(e) => set("tag", e.target.value)}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-300 transition-all"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">
                Due Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={form.due}
                onChange={(e) => set("due", e.target.value)}
                className={`w-full text-sm bg-slate-50 border rounded-xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:bg-white transition-all ${errors.due ? "border-rose-300 bg-rose-50/30" : "border-slate-200 focus:border-violet-300"}`}
              />
              {errors.due && <p className="text-xs text-rose-500 mt-1">{errors.due}</p>}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">Estimated Time</label>
              <input
                type="text"
                value={form.estimatedTime}
                onChange={(e) => set("estimatedTime", e.target.value)}
                placeholder="e.g. 2 hours, 30 min"
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-300 focus:bg-white transition-all"
              />
            </div>
          </div>
        </form>

        <div className="flex gap-3 px-6 py-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 py-2.5 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 text-sm font-semibold text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:shadow-lg hover:shadow-violet-500/25 hover:-translate-y-0.5 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-violet-500/20"
          >
            {mode === "add" ? "Create Task" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
