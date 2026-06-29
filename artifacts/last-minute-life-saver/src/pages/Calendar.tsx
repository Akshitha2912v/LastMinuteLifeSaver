import { useState } from "react";
import { useApp, type Task, type ScheduleItem } from "../context/AppContext";
import ConfirmDialog from "../components/ConfirmDialog";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

type ViewMode = "month" | "week" | "day";

const PRIORITY_DOT: Record<string, string> = {
  Critical: "bg-rose-500", High: "bg-orange-400", Medium: "bg-amber-400", Low: "bg-slate-400",
};
const TAG_COLORS = [
  { label: "Meeting", value: "bg-blue-100 text-blue-700" },
  { label: "Planning", value: "bg-violet-100 text-violet-700" },
  { label: "Personal", value: "bg-emerald-100 text-emerald-700" },
  { label: "High Priority", value: "bg-rose-100 text-rose-700" },
  { label: "Dev", value: "bg-slate-100 text-slate-700" },
];

function isoDate(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

interface EventForm { title: string; time: string; duration: string; tag: string; tagColor: string; }
const BLANK_EVENT: EventForm = { title: "", time: "09:00", duration: "1 hr", tag: "Meeting", tagColor: "bg-blue-100 text-blue-700" };

function formatTime(t: string) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h === 0 ? 12 : h > 12 ? h - 12 : h}:${String(m).padStart(2, "0")} ${ampm}`;
}

function getWeekDates(base: Date) {
  const start = new Date(base);
  start.setDate(base.getDate() - base.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export default function Calendar() {
  const { tasks, schedule, addScheduleItem, updateScheduleItem, deleteScheduleItem, updateTask } = useApp();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [view, setView] = useState<ViewMode>("month");
  const [selected, setSelected] = useState<string>(now.toISOString().slice(0, 10));
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleItem | null>(null);
  const [eventForm, setEventForm] = useState<EventForm>(BLANK_EVENT);
  const [confirmDel, setConfirmDel] = useState<number | null>(null);
  const [dragTask, setDragTask] = useState<Task | null>(null);

  // Month grid
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  function prevMonth() { if (month === 0) { setYear(y => y - 1); setMonth(11); } else setMonth(m => m - 1); }
  function nextMonth() { if (month === 11) { setYear(y => y + 1); setMonth(0); } else setMonth(m => m + 1); }
  function goToday() { setYear(now.getFullYear()); setMonth(now.getMonth()); setSelected(now.toISOString().slice(0, 10)); }

  function getDateStr(cellIdx: number): string {
    const dayNum = cellIdx - firstDay + 1;
    if (dayNum < 1) { const pd = prevMonthDays + dayNum; const pm = month === 0 ? 11 : month - 1; const py = month === 0 ? year - 1 : year; return isoDate(py, pm, pd); }
    if (dayNum > daysInMonth) { const nd = dayNum - daysInMonth; const nm = month === 11 ? 0 : month + 1; const ny = month === 11 ? year + 1 : year; return isoDate(ny, nm, nd); }
    return isoDate(year, month, dayNum);
  }

  function getTasksForDate(dateStr: string) { return tasks.filter(t => t.due.startsWith(dateStr)); }
  function getEventsForDate(dateStr: string) { return schedule.filter(s => s.date === dateStr).sort((a, b) => a.time.localeCompare(b.time)); }

  function openAddEvent(dateStr: string) {
    setSelected(dateStr); setEditingEvent(null);
    setEventForm(BLANK_EVENT); setShowEventForm(true);
  }
  function openEditEvent(ev: ScheduleItem) {
    setEditingEvent(ev);
    setEventForm({ title: ev.title, time: ev.time, duration: ev.duration, tag: ev.tag, tagColor: ev.tagColor });
    setShowEventForm(true);
  }
  function saveEvent() {
    if (!eventForm.title.trim()) return;
    if (editingEvent) {
      updateScheduleItem(editingEvent.id, { ...eventForm, date: selected });
    } else {
      addScheduleItem({ ...eventForm, done: false, date: selected });
    }
    setShowEventForm(false); setEditingEvent(null); setEventForm(BLANK_EVENT);
  }

  const selectedTasks = getTasksForDate(selected);
  const selectedEvents = getEventsForDate(selected);
  const weekDates = getWeekDates(new Date(selected + "T12:00:00"));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Calendar</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{tasks.filter(t => t.status !== "Done").length} active tasks · {schedule.filter(s => s.date === now.toISOString().slice(0, 10)).length} events today</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 gap-1">
            {(["month", "week", "day"] as ViewMode[]).map(v => (
              <button key={v} onClick={() => setView(v)} className={`text-xs font-semibold px-3 py-1.5 rounded-lg capitalize transition-all ${view === v ? "bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-300 shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-700"}`}>{v}</button>
            ))}
          </div>
          <button onClick={goToday} className="text-xs font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 dark:bg-violet-900/20 px-3 py-2 rounded-xl transition-colors border border-violet-200 dark:border-violet-700">Today</button>
          <button onClick={() => openAddEvent(selected)} className="text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 px-3 py-2 rounded-xl transition-colors shadow-sm">+ Event</button>
        </div>
      </div>

      <div className="flex gap-5">
        {/* Main Calendar */}
        <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          {/* Month Nav */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
            <button onClick={prevMonth} className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors">‹</button>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">{MONTHS[month]} {year}</h2>
            <button onClick={nextMonth} className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors">›</button>
          </div>

          {view === "month" && (
            <>
              <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-700">
                {DAYS.map(d => <div key={d} className="text-xs font-bold text-slate-400 dark:text-slate-500 text-center py-2">{d}</div>)}
              </div>
              <div className="grid grid-cols-7">
                {Array.from({ length: totalCells }, (_, i) => {
                  const dateStr = getDateStr(i);
                  const dayNum = i - firstDay + 1;
                  const isCurrentMonth = dayNum >= 1 && dayNum <= daysInMonth;
                  const isToday = dateStr === now.toISOString().slice(0, 10);
                  const isSelected = dateStr === selected;
                  const dayTasks = getTasksForDate(dateStr);
                  const dayEvents = getEventsForDate(dateStr);

                  return (
                    <div
                      key={i}
                      onClick={() => setSelected(dateStr)}
                      onDragOver={e => { e.preventDefault(); }}
                      onDrop={e => { e.preventDefault(); if (dragTask) { updateTask(dragTask.id, { due: dateStr + "T" + dragTask.due.slice(11, 16) }); setDragTask(null); } }}
                      className={`min-h-[80px] p-1.5 border-b border-r border-slate-50 dark:border-slate-700/50 cursor-pointer transition-colors group ${isCurrentMonth ? "" : "opacity-35"} ${isSelected ? "bg-violet-50 dark:bg-violet-900/20" : "hover:bg-slate-50 dark:hover:bg-slate-700/30"}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full ${isToday ? "bg-violet-600 text-white" : isSelected ? "text-violet-700 dark:text-violet-400" : "text-slate-600 dark:text-slate-300"}`}>
                          {parseInt(dateStr.slice(8), 10)}
                        </span>
                        <button onClick={e => { e.stopPropagation(); openAddEvent(dateStr); }} className="opacity-0 group-hover:opacity-100 text-violet-400 hover:text-violet-600 text-sm leading-none transition-opacity">+</button>
                      </div>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 2).map(ev => (
                          <div key={ev.id} onClick={e => { e.stopPropagation(); setSelected(dateStr); openEditEvent(ev); }} className={`text-xs px-1.5 py-0.5 rounded truncate font-medium cursor-pointer hover:opacity-80 ${ev.tagColor} ${ev.done ? "line-through opacity-50" : ""}`}>{ev.title}</div>
                        ))}
                        {dayTasks.slice(0, 2 - Math.min(dayEvents.length, 2)).map(t => (
                          <div
                            key={t.id}
                            draggable
                            onDragStart={() => setDragTask(t)}
                            onDragEnd={() => setDragTask(null)}
                            onClick={e => { e.stopPropagation(); setSelected(dateStr); }}
                            className={`flex items-center gap-1 text-xs px-1.5 py-0.5 rounded cursor-grab ${t.status === "Done" ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 line-through" : "bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300"}`}
                          >
                            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${PRIORITY_DOT[t.priority]}`} />
                            <span className="truncate">{t.title}</span>
                          </div>
                        ))}
                        {(dayTasks.length + dayEvents.length) > 2 && (
                          <div className="text-xs text-slate-400 px-1">{dayTasks.length + dayEvents.length - 2} more</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {view === "week" && (
            <>
              <div className="grid grid-cols-8 border-b border-slate-100 dark:border-slate-700">
                <div className="text-xs text-slate-400 py-2 text-center">Time</div>
                {weekDates.map((d, i) => {
                  const ds = d.toISOString().slice(0, 10);
                  const isToday = ds === now.toISOString().slice(0, 10);
                  return (
                    <div key={i} onClick={() => setSelected(ds)} className={`text-center py-2 cursor-pointer transition-colors ${isToday ? "bg-violet-50 dark:bg-violet-900/20" : "hover:bg-slate-50 dark:hover:bg-slate-700/30"}`}>
                      <p className="text-xs text-slate-400">{DAYS[d.getDay()]}</p>
                      <p className={`text-sm font-bold mt-0.5 ${isToday ? "text-violet-600" : "text-slate-700 dark:text-slate-200"}`}>{d.getDate()}</p>
                    </div>
                  );
                })}
              </div>
              <div className="overflow-y-auto max-h-[450px]">
                {Array.from({ length: 24 }, (_, hr) => (
                  <div key={hr} className="grid grid-cols-8 border-b border-slate-50 dark:border-slate-700/50 min-h-[48px]">
                    <div className="text-xs text-slate-400 px-2 py-1 text-right">{hr === 0 ? "12 AM" : hr < 12 ? `${hr} AM` : hr === 12 ? "12 PM" : `${hr - 12} PM`}</div>
                    {weekDates.map((d, di) => {
                      const ds = d.toISOString().slice(0, 10);
                      const timeStr = `${String(hr).padStart(2, "0")}:`;
                      const events = getEventsForDate(ds).filter(e => e.time.startsWith(timeStr));
                      const dayTasks = getTasksForDate(ds).filter(t => t.due.slice(11, 13) === String(hr).padStart(2, "0"));
                      return (
                        <div key={di} onClick={() => { setSelected(ds); if (events.length === 0 && dayTasks.length === 0) openAddEvent(ds); }} className={`border-l border-slate-50 dark:border-slate-700/50 p-0.5 cursor-pointer hover:bg-violet-50/30 dark:hover:bg-violet-900/10 transition-colors ${ds === selected ? "bg-violet-50/20" : ""}`}>
                          {events.map(ev => <div key={ev.id} onClick={e => { e.stopPropagation(); setSelected(ds); openEditEvent(ev); }} className={`text-xs px-1.5 py-0.5 rounded truncate mb-0.5 ${ev.tagColor} cursor-pointer hover:opacity-80`}>{ev.title}</div>)}
                          {dayTasks.map(t => <div key={t.id} className="text-xs bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 px-1.5 py-0.5 rounded truncate mb-0.5">{t.title}</div>)}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </>
          )}

          {view === "day" && (
            <div>
              <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100 dark:border-slate-700">
                <button onClick={() => { const d = new Date(selected + "T12:00:00"); d.setDate(d.getDate() - 1); setSelected(d.toISOString().slice(0, 10)); }} className="text-sm text-slate-500 hover:text-violet-600">‹ Prev</button>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{new Date(selected + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
                <button onClick={() => { const d = new Date(selected + "T12:00:00"); d.setDate(d.getDate() + 1); setSelected(d.toISOString().slice(0, 10)); }} className="text-sm text-slate-500 hover:text-violet-600">Next ›</button>
              </div>
              <div className="overflow-y-auto max-h-[430px]">
                {Array.from({ length: 24 }, (_, hr) => {
                  const timeStr = `${String(hr).padStart(2, "0")}:`;
                  const events = getEventsForDate(selected).filter(e => e.time.startsWith(timeStr));
                  const dayTasks = getTasksForDate(selected).filter(t => t.due.slice(11, 13) === String(hr).padStart(2, "0"));
                  const hasItems = events.length > 0 || dayTasks.length > 0;
                  return (
                    <div key={hr} className={`flex gap-3 border-b border-slate-50 dark:border-slate-700/50 px-4 py-2 min-h-[48px] ${hasItems ? "bg-violet-50/20 dark:bg-violet-900/5" : ""}`}>
                      <span className="text-xs text-slate-400 w-14 flex-shrink-0 text-right pt-0.5">{hr === 0 ? "12 AM" : hr < 12 ? `${hr} AM` : hr === 12 ? "12 PM" : `${hr - 12} PM`}</span>
                      <div className="flex-1 space-y-1">
                        {events.map(ev => (
                          <div key={ev.id} onClick={() => openEditEvent(ev)} className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer hover:opacity-80 transition-opacity ${ev.tagColor}`}>
                            <span className="text-xs font-bold">{formatTime(ev.time)}</span>
                            <span className="text-xs font-semibold truncate">{ev.title}</span>
                            <span className="text-xs ml-auto opacity-60">{ev.duration}</span>
                          </div>
                        ))}
                        {dayTasks.map(t => (
                          <div key={t.id} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300">
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${PRIORITY_DOT[t.priority]}`} />
                            <span className="text-xs font-semibold truncate">{t.title}</span>
                            <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-bold ${t.status === "Done" ? "bg-emerald-100 text-emerald-600" : "bg-violet-200 text-violet-700"}`}>{t.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: Selected Day */}
        <div className="w-72 space-y-4 flex-shrink-0">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Selected Day</p>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-0.5">
                  {new Date(selected + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                </p>
              </div>
              <button onClick={() => openAddEvent(selected)} className="text-xs text-violet-600 font-bold bg-violet-50 hover:bg-violet-100 px-2.5 py-1.5 rounded-lg transition-colors">+ Add</button>
            </div>

            {/* Events */}
            {selectedEvents.length > 0 && (
              <div className="p-3 space-y-2 border-b border-slate-100 dark:border-slate-700">
                <p className="text-xs font-bold text-slate-400 uppercase px-1">Schedule</p>
                {selectedEvents.map(ev => (
                  <div key={ev.id} className="group flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold ${ev.tagColor}`}>{ev.time}</div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-semibold truncate ${ev.done ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-200"}`}>{ev.title}</p>
                      <p className="text-xs text-slate-400">{ev.duration}</p>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEditEvent(ev)} className="text-slate-400 hover:text-violet-600 text-xs w-5 h-5 rounded flex items-center justify-center">✎</button>
                      <button onClick={() => setConfirmDel(ev.id)} className="text-slate-400 hover:text-rose-500 text-xs w-5 h-5 rounded flex items-center justify-center">✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tasks */}
            <div className="p-3 space-y-2">
              {selectedTasks.length === 0 && selectedEvents.length === 0 && (
                <div className="text-center py-6 text-slate-400">
                  <p className="text-2xl mb-1">📭</p>
                  <p className="text-xs font-medium">Nothing scheduled</p>
                  <button onClick={() => openAddEvent(selected)} className="mt-2 text-xs text-violet-600 font-semibold hover:underline">+ Add event</button>
                </div>
              )}
              {selectedTasks.length > 0 && (
                <>
                  <p className="text-xs font-bold text-slate-400 uppercase px-1">Tasks Due</p>
                  {selectedTasks.map(task => (
                    <div key={task.id} className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${PRIORITY_DOT[task.priority]}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold truncate ${task.status === "Done" ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-200"}`}>{task.title}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`text-xs ${task.status === "Done" ? "text-emerald-500" : "text-slate-400"}`}>{task.status}</span>
                          <span className="text-xs text-slate-300">·</span>
                          <span className="text-xs text-slate-400">{task.due.slice(11, 16)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Legend */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-4">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">Legend</p>
            <div className="space-y-1.5">
              {[{ color: "bg-rose-500", label: "Critical task" }, { color: "bg-orange-400", label: "High priority" }, { color: "bg-amber-400", label: "Medium priority" }, { color: "bg-violet-500", label: "Scheduled event" }].map(l => (
                <div key={l.label} className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
                  <span className="text-xs text-slate-500 dark:text-slate-400">{l.label}</span>
                </div>
              ))}
              <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                <p className="text-xs text-slate-400 italic">Drag tasks between dates to reschedule them.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Event Form Modal */}
      {showEventForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) { setShowEventForm(false); setEditingEvent(null); } }}>
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />
          <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">{editingEvent ? "Edit Event" : "Add Event"}</h3>
              <button onClick={() => { setShowEventForm(false); setEditingEvent(null); }} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Date</label>
              <p className="text-sm font-semibold text-violet-600">{new Date(selected + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Event Title *</label>
              <input autoFocus type="text" value={eventForm.title} onChange={e => setEventForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Team Standup" className="w-full text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Time</label>
                <input type="time" value={eventForm.time} onChange={e => setEventForm(f => ({ ...f, time: e.target.value }))} className="w-full text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500/30 text-slate-700 dark:text-slate-200" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-500 block mb-1.5">Duration</label>
                <input type="text" value={eventForm.duration} onChange={e => setEventForm(f => ({ ...f, duration: e.target.value }))} placeholder="1 hr" className="w-full text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-500/30 text-slate-700 dark:text-slate-200" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Category</label>
              <select value={eventForm.tag} onChange={e => { const t = TAG_COLORS.find(c => c.label === e.target.value); setEventForm(f => ({ ...f, tag: e.target.value, tagColor: t?.value ?? f.tagColor })); }} className="w-full text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 focus:outline-none text-slate-700 dark:text-slate-200">
                {TAG_COLORS.map(c => <option key={c.label}>{c.label}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-1">
              <button onClick={() => { setShowEventForm(false); setEditingEvent(null); }} className="flex-1 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 py-2.5 rounded-xl transition-colors">Cancel</button>
              <button onClick={saveEvent} disabled={!eventForm.title.trim()} className="flex-1 text-sm font-bold text-white bg-violet-600 hover:bg-violet-700 py-2.5 rounded-xl transition-all hover:-translate-y-0.5 disabled:opacity-50">Save</button>
            </div>
          </div>
        </div>
      )}

      {confirmDel !== null && (
        <ConfirmDialog title="Delete Event?" message="This will remove the event from your schedule." confirmLabel="Delete" danger onConfirm={() => { deleteScheduleItem(confirmDel); setConfirmDel(null); }} onCancel={() => setConfirmDel(null)} />
      )}
    </div>
  );
}
