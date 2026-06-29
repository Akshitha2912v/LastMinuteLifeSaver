import { useState, useRef } from "react";
import { useApp, type Profile } from "../context/AppContext";

interface Props { onClose: () => void; }

export default function EditProfileModal({ onClose }: Props) {
  const { profile, updateProfile } = useApp();
  const [form, setForm] = useState<Profile>({ ...profile });
  const [avatarPreview, setAvatarPreview] = useState<string>(profile.avatar || "");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const initials = form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert("Please choose an image under 2 MB."); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      const dataUrl = ev.target?.result as string;
      setAvatarPreview(dataUrl);
      setForm(f => ({ ...f, avatar: dataUrl }));
    };
    reader.readAsDataURL(file);
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 300));
    updateProfile(form);
    setSaving(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Edit Profile</h2>
            <button onClick={onClose} className="text-white/70 hover:text-white w-7 h-7 rounded-lg hover:bg-white/20 flex items-center justify-center transition-colors text-lg leading-none">×</button>
          </div>
          {/* Avatar */}
          <div className="flex items-end gap-4 mt-4">
            <div className="relative">
              {avatarPreview ? (
                <img src={avatarPreview} alt="avatar" className="w-20 h-20 rounded-2xl object-cover shadow-lg border-2 border-white/30" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-white text-2xl font-bold shadow-lg border-2 border-white/30">{initials}</div>
              )}
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-xl shadow-md flex items-center justify-center text-violet-600 hover:bg-violet-50 transition-colors text-sm"
                title="Change photo"
              >
                📷
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </div>
            <div>
              <p className="text-white font-bold text-lg leading-tight">{form.name || "Your Name"}</p>
              <p className="text-white/70 text-xs">{form.role || "Your Role"}</p>
              <button onClick={() => fileRef.current?.click()} className="mt-1 text-xs text-white/80 hover:text-white underline transition-colors">
                Change photo
              </button>
              {avatarPreview && (
                <button
                  onClick={() => { setAvatarPreview(""); setForm(f => ({ ...f, avatar: "" })); }}
                  className="ml-3 text-xs text-white/60 hover:text-white/90 transition-colors"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          {[
            { key: "name" as const, label: "Full Name", placeholder: "Jordan Smith", type: "text" },
            { key: "email" as const, label: "Email Address", placeholder: "you@example.com", type: "email" },
            { key: "role" as const, label: "Job Title / Role", placeholder: "Product Manager", type: "text" },
            { key: "timezone" as const, label: "Timezone", placeholder: "UTC-5 (EST)", type: "text" },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">{f.label}</label>
              <input
                type={f.type}
                value={form[f.key] as string}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                className="w-full text-sm bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30 placeholder-slate-400"
              />
            </div>
          ))}

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">Bio</label>
            <textarea
              value={form.bio || ""}
              onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
              placeholder="Tell us a little about yourself..."
              rows={3}
              className="w-full text-sm bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30 resize-none placeholder-slate-400"
            />
          </div>

          {!form.name.trim() && (
            <p className="text-xs text-rose-500 font-medium">Name is required.</p>
          )}

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 text-sm font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 py-3 rounded-2xl transition-colors">Cancel</button>
            <button
              onClick={handleSave}
              disabled={saving || !form.name.trim()}
              className="flex-1 flex items-center justify-center gap-2 text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 py-3 rounded-2xl transition-all hover:-translate-y-0.5 shadow-lg shadow-violet-500/20 disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</> : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
