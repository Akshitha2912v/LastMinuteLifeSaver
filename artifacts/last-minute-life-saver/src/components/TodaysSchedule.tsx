import { useState } from "react";
import { useApp, type ScheduleItem } from "../context/AppContext";
import ConfirmDialog from "./ConfirmDialog";

const TAG_COLORS = [
  { label: "Meeting", value: "bg-blue-100 text-blue-700" },
  { label: "Planning", value: "bg-violet-100 text-violet-700" },
  { label: "Personal", value: "bg-emerald-100 text-emerald-700" },
  { label: "High Priority", value: "bg-rose-100 text-rose-700" },
  { label: "Dev", value: "bg-slate-100 text-slate-700" },
];

const TODAY = new Date().toISOString().slice(0, 10);

function getCurrentTime(): string {
  const n = new Date();
  return `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
}

function isActive(item: ScheduleItem): boolean {
  if (item.done) return false;
  const now = getCurrentTime();
  return item.time <= now;
}

interface ScheduleFormState { title: string; time: string; duration: string; tag: string; tagColor: string; }
const BLANK: ScheduleFormState = { title: "", time: getCurrentTime(), duration: "30 min", tag: "Meeting", tagColor: "bg-blue-100 text-blue-700" };

export default function TodaysSchedule() {
  const { schedule, addScheduleItem, updateScheduleItem, deleteScheduleItem, toggleScheduleItem } = useApp();
  const [editing, setEditing] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<ScheduleFormState>(BLANK);
  const [confirmDel, setConfirmDel] = useState<number | null>(null);

  const todayItems = schedule.filter(s => s.date === TODAY).sort((a, b) => a.time.localeCompare(b.time));

  function startEdit(item: ScheduleItem) {
    setEditing(item.id);
    setForm({ title: item.title, time: item.time, duration: item.duration, tag: item.tag, tagColor: item.tagColor });
    setAdding(false);
  }

  function saveEdit() {
    if (!form.title.trim() || editing === null) return;
    updateScheduleItem(editing, { title: form.title, time: form.time, duration: form.duration, tag: form.tag, tagColor: form.tagColor });
    setEditing(null);
  }

  function saveAdd() {
    if (!form.title.trim()) return;
    addScheduleItem({ time: form.time, title: form.title, tag: form.tag, tagColor: form.tagColor, duration: form.duration, done: false, date: TODAY });
    setAdding(false);
    setForm(BLANK);
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Today's Schedule</h2>
          <p className="text-xs text-slate-400 mt-0.5">{todayItems.length} events · {todayItems.filter(s => s.done).length} done</p>
        </div>
        <button onClick={() => { setAdding(true); setEditing(null); setForm(BLANK); }} className="text-xs text-violet-600 font-semibold bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors">+ Add</button>
      </div>

      {adding && (
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-violet-50/30 dark:bg-violet-900/10 space-y-2">
          <input autoFocus type="text" placeholder="Event title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="w-full text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30" />
          <div className="grid grid-cols-3 gap-2">
            <input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} className="text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30" />
            <input type="text" placeholder="Duration" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} className="text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30" />
            <select value={form.tag} onChange={e => { const t = TAG_COLORS.find(c => c.label === e.target.value); setForm(f => ({ ...f, tag: e.target.value, tagColor: t?.value ?? f.tagColor })); }} className="text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-2 py-2 text-slate-700 dark:text-slate-200 focus:outline-none">
              {TAG_COLORS.map(c => <option key={c.label}>{c.label}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={saveAdd} className="flex-1 text-xs font-bold bg-violet-600 text-white py-2 rounded-lg hover:bg-violet-700 transition-colors">Save</button>
            <button onClick={() => setAdding(false)} className="flex-1 text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 py-2 rounded-lg hover:bg-slate-200 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
        {todayItems.length === 0 && !adding && (
          <div className="text-center py-8 text-slate-400">
            <p className="text-2xl mb-1">📅</p>
            <p className="text-xs font-medium">No events today. Add one above!</p>
          </div>
        )}
        {todayItems.map(item => (
          <div key={item.id}>
            {editing === item.id ? (
              <div className="p-3 rounded-xl border border-violet-200 bg-violet-50/30 dark:bg-violet-900/10 space-y-2">
                <input autoFocus type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="w-full text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30" />
                <div className="grid grid-cols-3 gap-2">
                  <input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} className="text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 focus:outline-none" />
                  <input type="text" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} className="text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2 focus:outline-none" />
                  <select value={form.tag} onChange={e => { const t = TAG_COLORS.find(c => c.label === e.target.value); setForm(f => ({ ...f, tag: e.target.value, tagColor: t?.value ?? f.tagColor })); }} className="text-sm bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-2 focus:outline-none">
                    {TAG_COLORS.map(c => <option key={c.label}>{c.label}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button onClick={saveEdit} className="flex-1 text-xs font-bold bg-violet-600 text-white py-1.5 rounded-lg">Save</button>
                  <button onClick={() => setEditing(null)} className="flex-1 text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 py-1.5 rounded-lg">Cancel</button>
                </div>
              </div>
            ) : (
              <div className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${isActive(item) && !item.done ? "bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border border-violet-200 dark:border-violet-700 shadow-sm" : item.done ? "opacity-50" : "hover:bg-slate-50 dark:hover:bg-slate-700/50"}`}>
                <div className="flex-shrink-0 text-right w-12">
                  <p className={`text-xs font-bold ${isActive(item) && !item.done ? "text-violet-600" : "text-slate-500 dark:text-slate-400"}`}>{item.time}</p>
                  <p className="text-xs text-slate-400">{item.duration}</p>
                </div>
                <button onClick={() => toggleScheduleItem(item.id)} className={`w-2 h-2 rounded-full flex-shrink-0 transition-all ${item.done ? "bg-emerald-400" : isActive(item) ? "bg-violet-500 ring-2 ring-violet-200" : "bg-slate-300 hover:bg-violet-400"}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${item.done ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-200"}`}>{item.title}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${item.tagColor}`}>{item.tag}</span>
                </div>
                {isActive(item) && !item.done && <span className="flex-shrink-0 text-xs bg-violet-600 text-white px-2 py-0.5 rounded-full font-medium animate-pulse">Now</span>}
                {item.done && <span className="flex-shrink-0 text-emerald-500 text-sm">✓</span>}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <button onClick={() => startEdit(item)} className="w-6 h-6 rounded-lg hover:bg-violet-100 hover:text-violet-600 flex items-center justify-center text-slate-400 transition-colors text-xs">✎</button>
                  <button onClick={() => setConfirmDel(item.id)} className="w-6 h-6 rounded-lg hover:bg-rose-100 hover:text-rose-500 flex items-center justify-center text-slate-400 transition-colors text-xs">✕</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {confirmDel !== null && (
        <ConfirmDialog title="Remove Event?" message="This will remove the event from your schedule." confirmLabel="Remove" danger onConfirm={() => { deleteScheduleItem(confirmDel); setConfirmDel(null); }} onCancel={() => setConfirmDel(null)} />
      )}
    </div>
  );
}
