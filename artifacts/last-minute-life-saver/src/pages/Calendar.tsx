import { useState } from "react";
import { schedule } from "../data/dummy";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function buildCalendar(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

const eventDays: Record<number, string> = { 28: "bg-violet-500", 30: "bg-rose-500", 2: "bg-emerald-500" };

export default function Calendar() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const today = now.getDate();

  const cells = buildCalendar(year, month);

  function prev() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function next() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Calendar</h2>
          <p className="text-sm text-slate-500 mt-0.5">Manage your schedule</p>
        </div>
        <button className="bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-md shadow-violet-500/25 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
          + New Event
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-800">{MONTHS[month]} {year}</h3>
            <div className="flex gap-2">
              <button onClick={prev} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-violet-100 hover:text-violet-600 flex items-center justify-center text-slate-600 transition-colors text-sm font-bold">‹</button>
              <button onClick={next} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-violet-100 hover:text-violet-600 flex items-center justify-center text-slate-600 transition-colors text-sm font-bold">›</button>
            </div>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-7 mb-2">
              {DAYS.map(d => (
                <div key={d} className="text-center text-xs font-bold text-slate-400 py-2">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, i) => (
                <div
                  key={i}
                  className={`aspect-square flex flex-col items-center justify-center rounded-xl text-sm transition-all duration-200 ${
                    day === null ? "" :
                    day === today && month === now.getMonth() && year === now.getFullYear()
                      ? "bg-gradient-to-br from-violet-500 to-purple-600 text-white font-bold shadow-md shadow-violet-500/30"
                      : "hover:bg-slate-50 text-slate-600 cursor-pointer hover:text-violet-600 font-medium"
                  }`}
                >
                  {day}
                  {day && eventDays[day] && (
                    <div className={`w-1 h-1 rounded-full mt-0.5 ${eventDays[day]}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-base font-bold text-slate-800">Today's Events</h3>
            <p className="text-xs text-slate-400 mt-0.5">{schedule.length} scheduled</p>
          </div>
          <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
            {schedule.map((item) => (
              <div key={item.id} className={`p-3 rounded-xl border transition-all ${item.active ? "border-violet-200 bg-violet-50" : "border-slate-100 hover:bg-slate-50"}`}>
                <div className="flex justify-between items-start">
                  <p className={`text-sm font-semibold ${item.done ? "line-through text-slate-400" : "text-slate-700"}`}>{item.title}</p>
                  {item.active && <span className="text-xs bg-violet-600 text-white px-1.5 py-0.5 rounded-full font-medium animate-pulse">Now</span>}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-400">{item.time}</span>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-xs text-slate-400">{item.duration}</span>
                  <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${item.tagColor}`}>{item.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
