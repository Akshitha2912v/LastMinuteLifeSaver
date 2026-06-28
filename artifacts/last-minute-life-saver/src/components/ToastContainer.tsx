import { useApp } from "../context/AppContext";

const icons = { success: "✓", error: "✕", info: "ℹ", warning: "⚠" };
const colors = {
  success: "bg-emerald-600 text-white",
  error: "bg-rose-600 text-white",
  info: "bg-blue-600 text-white",
  warning: "bg-amber-500 text-white",
};

export default function ToastContainer() {
  const { toasts, removeToast } = useApp();
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[999] flex flex-col gap-2 items-center pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-sm font-semibold pointer-events-auto animate-[slideUp_0.3s_ease] ${colors[t.type]}`}
          style={{ minWidth: 240, maxWidth: 400 }}
        >
          <span className="text-base leading-none">{icons[t.type]}</span>
          <span className="flex-1">{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="opacity-70 hover:opacity-100 text-base leading-none">×</button>
        </div>
      ))}
    </div>
  );
}
