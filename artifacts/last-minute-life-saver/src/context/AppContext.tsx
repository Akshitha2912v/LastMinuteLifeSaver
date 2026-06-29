import { createContext, useContext, useReducer, useEffect, useCallback, useState, type ReactNode } from "react";

export interface Subtask { id: number; title: string; done: boolean; }
export interface Task {
  id: number; title: string; description: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  status: "Todo" | "In Progress" | "Done";
  due: string; tag: string; estimatedTime: string;
  subtasks: Subtask[]; createdAt: string;
}
export interface ScheduleItem {
  id: number; time: string; title: string; tag: string;
  tagColor: string; duration: string; done: boolean; date: string;
}
export interface AppNotification {
  id: number; title: string; message: string;
  type: "info" | "success" | "warning" | "error";
  read: boolean; createdAt: string;
}
export interface AppSettings {
  theme: "light" | "dark";
  notifications: { email: boolean; push: boolean; aiAlerts: boolean; weeklySummary: boolean; teamActivity: boolean; };
  ai: { apiKey: string; model: string; };
}
export interface Profile { name: string; email: string; role: string; timezone: string; plan: string; bio: string; avatar: string; }
export interface Toast { id: number; message: string; type: "success" | "error" | "info" | "warning"; }

const TODAY = new Date().toISOString().slice(0, 10);
const daysFrom = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 16);

const DEFAULT_TASKS: Task[] = [
  { id: 1, title: "Submit Q3 Financial Report", description: "Compile and review all Q3 financial data.", priority: "Critical", status: "In Progress", due: `${TODAY}T17:00`, tag: "Finance", estimatedTime: "3 hours", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Compile revenue data", done: true }, { id: 2, title: "Review expense reports", done: false }, { id: 3, title: "Draft executive summary", done: false }, { id: 4, title: "Get sign-off from CFO", done: false }, { id: 5, title: "Submit to portal", done: false }] },
  { id: 2, title: "Deploy Hotfix to Production", description: "Critical bug fix for authentication module.", priority: "High", status: "In Progress", due: `${TODAY}T15:00`, tag: "Engineering", estimatedTime: "1.5 hours", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Run test suite", done: true }, { id: 2, title: "Code review approval", done: true }, { id: 3, title: "Stage deployment", done: true }, { id: 4, title: "Monitor post-deploy metrics", done: false }, { id: 5, title: "Update status page", done: false }] },
  { id: 3, title: "Prepare Investor Pitch Deck", description: "Version 2 of pitch deck for Series A round.", priority: "High", status: "In Progress", due: daysFrom(1), tag: "Business", estimatedTime: "4 hours", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Market analysis slides", done: true }, { id: 2, title: "Financial projections", done: false }, { id: 3, title: "Team & product overview", done: false }, { id: 4, title: "Design review", done: false }] },
  { id: 4, title: "Resolve Customer Escalation #4821", description: "Enterprise client reporting data sync issues.", priority: "Medium", status: "In Progress", due: daysFrom(1), tag: "Support", estimatedTime: "2 hours", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Reproduce the issue", done: true }, { id: 2, title: "Identify root cause", done: true }, { id: 3, title: "Apply fix", done: false }, { id: 4, title: "Notify customer", done: false }] },
  { id: 5, title: "Team Standup Notes", description: "Document key decisions from standup.", priority: "Low", status: "Done", due: `${TODAY}T09:00`, tag: "Team", estimatedTime: "15 min", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Write notes", done: true }, { id: 2, title: "Share in Slack", done: true }] },
  { id: 6, title: "Product Roadmap Review", description: "Quarterly review with stakeholders.", priority: "Medium", status: "Done", due: `${TODAY}T10:30`, tag: "Product", estimatedTime: "1 hour", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Prepare agenda", done: true }, { id: 2, title: "Present roadmap", done: true }, { id: 3, title: "Capture feedback", done: true }] },
  { id: 7, title: "Sprint Retrospective Notes", description: "Document retrospective outcomes.", priority: "Medium", status: "Todo", due: daysFrom(2), tag: "Product", estimatedTime: "30 min", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Collect team feedback", done: false }, { id: 2, title: "Summarize action items", done: false }] },
  { id: 8, title: "GDPR Compliance Review", description: "Annual review of data processing.", priority: "High", status: "Todo", due: daysFrom(3), tag: "Legal", estimatedTime: "5 hours", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Audit data flows", done: false }, { id: 2, title: "Update privacy policy", done: false }, { id: 3, title: "Legal sign-off", done: false }] },
  { id: 9, title: "Annual Performance Reviews", description: "Complete evaluations for direct reports.", priority: "Medium", status: "Todo", due: daysFrom(7), tag: "HR", estimatedTime: "6 hours", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Draft evaluations", done: false }, { id: 2, title: "Schedule 1-on-1s", done: false }, { id: 3, title: "Submit to HR system", done: false }] },
  { id: 10, title: "Update API Documentation", description: "Refresh documentation for v2 endpoints.", priority: "Low", status: "Todo", due: daysFrom(5), tag: "Engineering", estimatedTime: "2 hours", createdAt: new Date().toISOString(), subtasks: [{ id: 1, title: "Review changed endpoints", done: false }, { id: 2, title: "Update Swagger spec", done: false }] },
];

const DEFAULT_SCHEDULE: ScheduleItem[] = [
  { id: 1, time: "09:00", title: "Team Standup", tag: "Meeting", tagColor: "bg-blue-100 text-blue-700", duration: "30 min", done: true, date: TODAY },
  { id: 2, time: "10:30", title: "Product Roadmap Review", tag: "Planning", tagColor: "bg-violet-100 text-violet-700", duration: "1 hr", done: true, date: TODAY },
  { id: 3, time: "12:00", title: "Lunch & Learning Session", tag: "Personal", tagColor: "bg-emerald-100 text-emerald-700", duration: "1 hr", done: false, date: TODAY },
  { id: 4, time: "14:00", title: "Client Presentation — Q3 Results", tag: "High Priority", tagColor: "bg-rose-100 text-rose-700", duration: "2 hr", done: false, date: TODAY },
  { id: 5, time: "16:30", title: "Code Review: Auth Module", tag: "Dev", tagColor: "bg-slate-100 text-slate-700", duration: "45 min", done: false, date: TODAY },
  { id: 6, time: "17:30", title: "Daily Wrap-up & Planning", tag: "Planning", tagColor: "bg-violet-100 text-violet-700", duration: "30 min", done: false, date: TODAY },
];

const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  notifications: { email: true, push: true, aiAlerts: true, weeklySummary: false, teamActivity: true },
  ai: { apiKey: "", model: "gemini-2.0-flash" },
};
const DEFAULT_PROFILE: Profile = { name: "Jordan Smith", email: "jordan@lastminutelifesaver.com", role: "Product Manager", timezone: "UTC-5 (EST)", plan: "Pro", bio: "Productivity enthusiast and project lead. Passionate about shipping great products on time.", avatar: "" };

function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function save(key: string, value: unknown) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ } }

interface State { tasks: Task[]; schedule: ScheduleItem[]; notifications: AppNotification[]; settings: AppSettings; profile: Profile; }
type Action =
  | { type: "ADD_TASK"; task: Task } | { type: "UPDATE_TASK"; id: number; updates: Partial<Task> } | { type: "DELETE_TASK"; id: number }
  | { type: "ADD_SCHEDULE"; item: ScheduleItem } | { type: "UPDATE_SCHEDULE"; id: number; updates: Partial<ScheduleItem> } | { type: "DELETE_SCHEDULE"; id: number }
  | { type: "ADD_NOTIFICATION"; notif: AppNotification } | { type: "MARK_READ"; id: number } | { type: "MARK_ALL_READ" } | { type: "CLEAR_NOTIFICATIONS" }
  | { type: "UPDATE_SETTINGS"; settings: Partial<AppSettings> } | { type: "UPDATE_PROFILE"; profile: Partial<Profile> } | { type: "CLEAR_ALL" };

function mergeSettings(cur: AppSettings, p: Partial<AppSettings>): AppSettings {
  return { ...cur, ...p, notifications: { ...cur.notifications, ...(p.notifications ?? {}) }, ai: { ...cur.ai, ...(p.ai ?? {}) } };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD_TASK": return { ...state, tasks: [action.task, ...state.tasks] };
    case "UPDATE_TASK": return { ...state, tasks: state.tasks.map(t => t.id === action.id ? { ...t, ...action.updates } : t) };
    case "DELETE_TASK": return { ...state, tasks: state.tasks.filter(t => t.id !== action.id) };
    case "ADD_SCHEDULE": return { ...state, schedule: [...state.schedule, action.item] };
    case "UPDATE_SCHEDULE": return { ...state, schedule: state.schedule.map(s => s.id === action.id ? { ...s, ...action.updates } : s) };
    case "DELETE_SCHEDULE": return { ...state, schedule: state.schedule.filter(s => s.id !== action.id) };
    case "ADD_NOTIFICATION": return { ...state, notifications: [action.notif, ...state.notifications].slice(0, 50) };
    case "MARK_READ": return { ...state, notifications: state.notifications.map(n => n.id === action.id ? { ...n, read: true } : n) };
    case "MARK_ALL_READ": return { ...state, notifications: state.notifications.map(n => ({ ...n, read: true })) };
    case "CLEAR_NOTIFICATIONS": return { ...state, notifications: [] };
    case "UPDATE_SETTINGS": return { ...state, settings: mergeSettings(state.settings, action.settings) };
    case "UPDATE_PROFILE": return { ...state, profile: { ...state.profile, ...action.profile } };
    case "CLEAR_ALL": return { tasks: DEFAULT_TASKS, schedule: DEFAULT_SCHEDULE, notifications: [], settings: DEFAULT_SETTINGS, profile: DEFAULT_PROFILE };
    default: return state;
  }
}

interface CtxValue {
  tasks: Task[]; schedule: ScheduleItem[]; notifications: AppNotification[]; settings: AppSettings; profile: Profile; toasts: Toast[];
  addTask(t: Omit<Task, "id" | "createdAt">): void;
  updateTask(id: number, u: Partial<Task>): void;
  deleteTask(id: number): void;
  toggleTask(id: number): void;
  toggleSubtask(taskId: number, subId: number): void;
  addScheduleItem(item: Omit<ScheduleItem, "id">): void;
  updateScheduleItem(id: number, u: Partial<ScheduleItem>): void;
  deleteScheduleItem(id: number): void;
  toggleScheduleItem(id: number): void;
  addNotification(n: Omit<AppNotification, "id" | "createdAt" | "read">): void;
  markNotificationRead(id: number): void;
  markAllRead(): void;
  clearNotifications(): void;
  updateSettings(s: Partial<AppSettings>): void;
  updateProfile(p: Partial<Profile>): void;
  clearAllData(): void;
  toast(message: string, type?: Toast["type"]): void;
  removeToast(id: number): void;
  computedStats: { tasksToday: number; completed: number; overdue: number; productivityScore: number; };
}

const AppCtx = createContext<CtxValue | null>(null);
const seq = { task: 200, sched: 100, notif: 100, toast: 1 };

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({
    tasks: load("lm_tasks", DEFAULT_TASKS),
    schedule: load("lm_schedule", DEFAULT_SCHEDULE),
    notifications: load("lm_notifications", [] as AppNotification[]),
    settings: load("lm_settings", DEFAULT_SETTINGS),
    profile: load("lm_profile", DEFAULT_PROFILE),
  }));
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => { save("lm_tasks", state.tasks); }, [state.tasks]);
  useEffect(() => { save("lm_schedule", state.schedule); }, [state.schedule]);
  useEffect(() => { save("lm_notifications", state.notifications); }, [state.notifications]);
  useEffect(() => { save("lm_settings", state.settings); }, [state.settings]);
  useEffect(() => { save("lm_profile", state.profile); }, [state.profile]);
  useEffect(() => {
    if (state.settings.theme === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [state.settings.theme]);

  const toast = useCallback((message: string, type: Toast["type"] = "success") => {
    const id = seq.toast++;
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);

  const removeToast = useCallback((id: number) => setToasts(p => p.filter(t => t.id !== id)), []);

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const doneCount = state.tasks.filter(t => t.status === "Done").length;
  const overdueCount = state.tasks.filter(t => t.status !== "Done" && !!t.due && new Date(t.due) < now).length;
  const total = state.tasks.length || 1;
  const computedStats = {
    tasksToday: state.tasks.filter(t => t.due.startsWith(todayStr)).length,
    completed: doneCount,
    overdue: overdueCount,
    productivityScore: Math.min(100, Math.round((doneCount / total) * 75 + Math.max(0, 25 - overdueCount * 8))),
  };

  const addTask = useCallback((t: Omit<Task, "id" | "createdAt">) => {
    const task: Task = { ...t, id: seq.task++, createdAt: new Date().toISOString() };
    dispatch({ type: "ADD_TASK", task });
    dispatch({ type: "ADD_NOTIFICATION", notif: { id: seq.notif++, title: "Task Created", message: `"${task.title}" added.`, type: "success", read: false, createdAt: new Date().toISOString() } });
    toast(`"${task.title}" created`);
  }, [toast]);

  const updateTask = useCallback((id: number, updates: Partial<Task>) => {
    dispatch({ type: "UPDATE_TASK", id, updates });
    toast("Task updated");
  }, [toast]);

  const deleteTask = useCallback((id: number) => {
    const t = state.tasks.find(x => x.id === id);
    dispatch({ type: "DELETE_TASK", id });
    toast(`"${t?.title ?? "Task"}" deleted`, "error");
  }, [state.tasks, toast]);

  const toggleTask = useCallback((id: number) => {
    const t = state.tasks.find(x => x.id === id);
    if (!t) return;
    const markDone = t.status !== "Done";
    const newStatus: Task["status"] = markDone ? "Done" : "Todo";
    const subtasks = t.subtasks.map(s => ({ ...s, done: markDone }));
    dispatch({ type: "UPDATE_TASK", id, updates: { status: newStatus, subtasks } });
    if (markDone) {
      dispatch({ type: "ADD_NOTIFICATION", notif: { id: seq.notif++, title: "Task Completed", message: `"${t.title}" marked done!`, type: "success", read: false, createdAt: new Date().toISOString() } });
      toast(`"${t.title}" completed! 🎉`);
    } else {
      toast(`"${t.title}" reopened`, "info");
    }
  }, [state.tasks, toast]);

  const toggleSubtask = useCallback((taskId: number, subId: number) => {
    const t = state.tasks.find(x => x.id === taskId);
    if (!t) return;
    const subtasks = t.subtasks.map(s => s.id === subId ? { ...s, done: !s.done } : s);
    const doneN = subtasks.filter(s => s.done).length;
    const status: Task["status"] = doneN === subtasks.length && subtasks.length > 0 ? "Done" : doneN > 0 ? "In Progress" : "Todo";
    dispatch({ type: "UPDATE_TASK", id: taskId, updates: { subtasks, status } });
  }, [state.tasks]);

  const addScheduleItem = useCallback((item: Omit<ScheduleItem, "id">) => {
    dispatch({ type: "ADD_SCHEDULE", item: { ...item, id: seq.sched++ } });
    toast("Schedule item added");
  }, [toast]);
  const updateScheduleItem = useCallback((id: number, u: Partial<ScheduleItem>) => { dispatch({ type: "UPDATE_SCHEDULE", id, updates: u }); toast("Schedule updated"); }, [toast]);
  const deleteScheduleItem = useCallback((id: number) => { dispatch({ type: "DELETE_SCHEDULE", id }); toast("Removed from schedule", "error"); }, [toast]);
  const toggleScheduleItem = useCallback((id: number) => {
    const s = state.schedule.find(x => x.id === id);
    if (s) dispatch({ type: "UPDATE_SCHEDULE", id, updates: { done: !s.done } });
  }, [state.schedule]);

  const addNotification = useCallback((n: Omit<AppNotification, "id" | "createdAt" | "read">) => {
    dispatch({ type: "ADD_NOTIFICATION", notif: { ...n, id: seq.notif++, read: false, createdAt: new Date().toISOString() } });
  }, []);
  const markNotificationRead = useCallback((id: number) => dispatch({ type: "MARK_READ", id }), []);
  const markAllRead = useCallback(() => dispatch({ type: "MARK_ALL_READ" }), []);
  const clearNotifications = useCallback(() => dispatch({ type: "CLEAR_NOTIFICATIONS" }), []);
  const updateSettings = useCallback((s: Partial<AppSettings>) => dispatch({ type: "UPDATE_SETTINGS", settings: s }), []);
  const updateProfile = useCallback((p: Partial<Profile>) => { dispatch({ type: "UPDATE_PROFILE", profile: p }); toast("Profile updated"); }, [toast]);
  const clearAllData = useCallback(() => {
    dispatch({ type: "CLEAR_ALL" });
    ["lm_tasks", "lm_schedule", "lm_notifications", "lm_settings", "lm_profile"].forEach(k => localStorage.removeItem(k));
    toast("All data cleared", "info");
  }, [toast]);

  return (
    <AppCtx.Provider value={{
      tasks: state.tasks, schedule: state.schedule, notifications: state.notifications,
      settings: state.settings, profile: state.profile, toasts,
      addTask, updateTask, deleteTask, toggleTask, toggleSubtask,
      addScheduleItem, updateScheduleItem, deleteScheduleItem, toggleScheduleItem,
      addNotification, markNotificationRead, markAllRead, clearNotifications,
      updateSettings, updateProfile, clearAllData, toast, removeToast, computedStats,
    }}>
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
