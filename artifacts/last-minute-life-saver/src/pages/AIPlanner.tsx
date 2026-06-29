import { useState } from "react";
import { useApp } from "../context/AppContext";

const TODAY = new Date().toISOString().slice(0, 10);
const daysFrom = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 16);

interface GeneratedTask {
  title: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  deadline: string;
  estimatedTime: string;
  description: string;
  subtasks?: string[];
}

interface AIPlan {
  schedule: string;
  tasks: GeneratedTask[];
  tips: string[];
}

function buildPrompt(goal: string, deadline: string, hours: string): string {
  return `You are a world-class productivity coach. A user needs help achieving this goal:

GOAL: "${goal}"
DEADLINE: ${deadline}
HOURS PER DAY: ${hours}

Respond ONLY with valid JSON (no markdown code blocks):
{
  "schedule": "2-3 sentence strategy overview.",
  "tasks": [
    {
      "title": "Specific actionable task",
      "priority": "High",
      "deadline": "${daysFrom(2)}",
      "estimatedTime": "2 hours",
      "description": "One sentence description.",
      "subtasks": ["Step 1", "Step 2", "Step 3"]
    }
  ],
  "tips": ["Practical tip 1", "Practical tip 2", "Practical tip 3"]
}

Rules:
- Generate 4-6 tasks ordered chronologically
- Priority must be exactly: Critical, High, Medium, or Low
- Deadline format: YYYY-MM-DDTHH:MM (starting from ${TODAY})
- Each task should have 2-4 subtasks
- Be specific and actionable`;
}

function parseAIPlan(text: string): AIPlan | null {
  try {
    const clean = text.trim().replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "");
    return JSON.parse(clean) as AIPlan;
  } catch { return null; }
}

const PRIORITY_BADGE: Record<string, string> = {
  Critical: "bg-rose-100 text-rose-700 border-rose-200",
  High: "bg-orange-100 text-orange-700 border-orange-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Low: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function AIPlanner() {
  const { settings, updateSettings, addTask, toast } = useApp();
  const [goal, setGoal] = useState("");
  const [deadline, setDeadline] = useState(daysFrom(7).slice(0, 10));
  const [hoursPerDay, setHoursPerDay] = useState("4");
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<AIPlan | null>(null);
  const [error, setError] = useState("");
  const [added, setAdded] = useState<Set<number>>(new Set());
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [keyDraft, setKeyDraft] = useState("");
  const [history, setHistory] = useState<{ goal: string; plan: AIPlan }[]>([]);

  async function generatePlan() {
    if (!goal.trim()) { setError("Please describe your goal first."); return; }
    if (!settings.ai.apiKey) { setShowKeyInput(true); setError(""); return; }
    setLoading(true); setError(""); setPlan(null); setAdded(new Set());

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${settings.ai.model}:generateContent?key=${settings.ai.apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: buildPrompt(goal, deadline, hoursPerDay) }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
          }),
        }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({})) as { error?: { message?: string } };
        throw new Error(err?.error?.message ?? `API error ${res.status}`);
      }
      const data = await res.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const parsed = parseAIPlan(text);
      if (!parsed || !parsed.tasks?.length) throw new Error("AI returned unexpected format. Please try again.");
      setPlan(parsed);
      setHistory(h => [{ goal, plan: parsed }, ...h].slice(0, 5));
      toast("AI plan generated! ✨");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      if (msg.includes("API_KEY_INVALID") || msg.includes("401") || msg.includes("403")) {
        setError("Invalid API key. Get a free key at aistudio.google.com/apikey");
      } else {
        setError(msg);
      }
    } finally { setLoading(false); }
  }

  function saveApiKey() {
    if (!keyDraft.trim()) return;
    updateSettings({ ai: { ...settings.ai, apiKey: keyDraft.trim() } });
    setKeyDraft(""); setShowKeyInput(false);
    toast("API key saved. You're ready to plan!");
  }

  function addGeneratedTask(idx: number) {
    if (!plan) return;
    const t = plan.tasks[idx];
    const subtasks = (t.subtasks ?? []).map((s, i) => ({ id: i + 1, title: s, done: false }));
    addTask({
      title: t.title, description: t.description, priority: t.priority,
      status: "Todo", due: t.deadline || daysFrom(3),
      tag: "AI Planner", estimatedTime: t.estimatedTime, subtasks,
    });
    setAdded(p => new Set(p).add(idx));
  }

  function addAllTasks() {
    if (!plan) return;
    plan.tasks.forEach((_, i) => { if (!added.has(i)) addGeneratedTask(i); });
    toast(`${plan.tasks.length} tasks added to Task Manager! 🎯`);
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">AI Planner</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Describe your goal — AI will create a complete action plan with tasks, subtasks, and deadlines.</p>
      </div>

      {/* API Key Banner */}
      {!settings.ai.apiKey && !showKeyInput && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl p-4 flex items-start gap-3">
          <span className="text-xl flex-shrink-0">🔑</span>
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-800 dark:text-amber-300">Gemini API Key Required</p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
              Get a <strong>free</strong> key from{" "}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="underline font-semibold">Google AI Studio</a>.
              It's stored locally and never shared.
            </p>
          </div>
          <button onClick={() => setShowKeyInput(true)} className="text-xs font-bold text-amber-700 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors flex-shrink-0">
            Add Key →
          </button>
        </div>
      )}

      {/* Key Input */}
      {showKeyInput && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-violet-200 dark:border-violet-700 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">🔐</span>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Enter your Gemini API Key</p>
            </div>
            <button onClick={() => setShowKeyInput(false)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Visit <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-violet-600 underline font-medium">aistudio.google.com/apikey</a> → Create API key → Copy and paste below.
          </p>
          <div className="flex gap-2">
            <input
              type="password" value={keyDraft}
              onChange={e => setKeyDraft(e.target.value)}
              onKeyDown={e => e.key === "Enter" && saveApiKey()}
              placeholder="AIzaSy..."
              className="flex-1 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30 font-mono"
            />
            <button onClick={saveApiKey} className="text-sm font-bold bg-violet-600 text-white px-4 py-2.5 rounded-xl hover:bg-violet-700 transition-colors">Save</button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Model:</span>
            <select
              value={settings.ai.model}
              onChange={e => updateSettings({ ai: { ...settings.ai, model: e.target.value } })}
              className="text-xs bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg px-2 py-1 text-slate-600 dark:text-slate-300 focus:outline-none"
            >
              <option value="gemini-2.0-flash">gemini-2.0-flash (Fast, Recommended)</option>
              <option value="gemini-1.5-flash">gemini-1.5-flash</option>
              <option value="gemini-1.5-pro">gemini-1.5-pro (More detailed)</option>
            </select>
          </div>
        </div>
      )}

      {/* Goal Input */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">What's your goal?</h2>
          {settings.ai.apiKey && (
            <button onClick={() => setShowKeyInput(v => !v)} className="text-xs text-slate-400 hover:text-violet-600 transition-colors font-medium">
              🔑 {showKeyInput ? "Hide" : "Update key"}
            </button>
          )}
        </div>

        <textarea
          value={goal}
          onChange={e => { setGoal(e.target.value); if (error) setError(""); }}
          placeholder="e.g. Launch a landing page for my SaaS app in 2 weeks, including copy, design, email signup, and basic analytics..."
          rows={3}
          className="w-full text-sm bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl px-4 py-3 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30 resize-none placeholder-slate-400"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">Target Deadline</label>
            <input
              type="date" value={deadline} min={TODAY}
              onChange={e => setDeadline(e.target.value)}
              className="w-full text-sm bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">Hours Available Per Day</label>
            <select
              value={hoursPerDay} onChange={e => setHoursPerDay(e.target.value)}
              className="w-full text-sm bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
            >
              {["1", "2", "3", "4", "6", "8", "10"].map(h => (
                <option key={h} value={h}>{h} hour{h !== "1" ? "s" : ""} per day</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-xs rounded-xl px-4 py-3 font-medium">{error}</div>
        )}

        <button
          onClick={generatePlan}
          disabled={loading || !goal.trim()}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 rounded-xl shadow-lg shadow-violet-500/25 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {loading ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating your plan...</>
          ) : (
            <><span className="text-base">✦</span> Generate AI Plan</>
          )}
        </button>
      </div>

      {/* Generated Plan */}
      {plan && (
        <div className="space-y-4 animate-[fadeIn_0.4s_ease]">
          {/* Strategy */}
          <div className="bg-gradient-to-br from-violet-50 to-purple-50/50 dark:from-violet-900/20 dark:to-purple-900/10 border border-violet-200 dark:border-violet-700 rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                <span className="text-white text-xs font-bold">AI</span>
              </div>
              <h3 className="text-sm font-bold text-violet-800 dark:text-violet-300">Strategy Overview</h3>
            </div>
            <p className="text-sm text-violet-700 dark:text-violet-300 leading-relaxed">{plan.schedule}</p>
          </div>

          {/* Tasks */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Generated Tasks</h3>
                <p className="text-xs text-slate-400 mt-0.5">{plan.tasks.length} tasks with subtasks and deadlines</p>
              </div>
              <button
                onClick={addAllTasks}
                className="text-xs font-bold text-violet-600 bg-violet-50 hover:bg-violet-100 dark:bg-violet-900/20 dark:hover:bg-violet-900/40 border border-violet-200 dark:border-violet-700 px-3 py-1.5 rounded-lg transition-colors"
              >
                + Add All to Tasks
              </button>
            </div>
            <div className="p-4 space-y-3">
              {plan.tasks.map((t, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-xl border transition-all ${added.has(i) ? "border-emerald-200 bg-emerald-50/40 dark:bg-emerald-900/10 dark:border-emerald-800" : "border-slate-100 dark:border-slate-700 hover:border-violet-200 dark:hover:border-violet-700 hover:shadow-sm"}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-xs transition-all ${added.has(i) ? "bg-emerald-500 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"}`}>
                      {added.has(i) ? "✓" : i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t.title}</p>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${PRIORITY_BADGE[t.priority] ?? "bg-slate-100 text-slate-600 border-slate-200"}`}>{t.priority}</span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{t.description}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                        <span>⏰ {t.deadline ? new Date(t.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "TBD"}</span>
                        <span>⏱ {t.estimatedTime}</span>
                      </div>
                      {t.subtasks && t.subtasks.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {t.subtasks.map((sub, si) => (
                            <div key={si} className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <div className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                              {sub}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {!added.has(i) ? (
                      <button
                        onClick={() => addGeneratedTask(i)}
                        className="flex-shrink-0 text-xs font-bold text-violet-600 bg-violet-50 hover:bg-violet-100 border border-violet-200 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        + Add
                      </button>
                    ) : (
                      <span className="flex-shrink-0 text-xs text-emerald-600 font-bold">Added ✓</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          {plan.tips.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">💡 Productivity Tips</h3>
              <div className="space-y-2.5">
                {plan.tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recent Plans */}
      {history.length > 1 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-3">Recent Plans</h3>
          <div className="space-y-1">
            {history.slice(1).map((h, i) => (
              <button
                key={i}
                onClick={() => { setGoal(h.goal); setPlan(h.plan); setAdded(new Set()); }}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-left group"
              >
                <span className="text-slate-400 group-hover:text-violet-500 transition-colors">↩</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{h.goal}</p>
                  <p className="text-xs text-slate-400">{h.plan.tasks.length} tasks generated</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
