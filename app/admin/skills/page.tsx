"use client";

import { Icon } from "@iconify/react";
import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";

interface Skill {
  id: string;
  name: string;
  icon: string | null;
  level: number;
  category: string;
}

const CATEGORIES = ["Programming", "Mobile", "Web", "AI", "Tools", "Others"];

const BLANK_SKILL: Omit<Skill, "id"> = { name: "", icon: "", level: 80, category: "Programming" };

export default function AdminSkillsPage() {
  const [supabase] = useState(createClient);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; mode: "add" | "edit"; data: Omit<Skill, "id"> & { id?: string } }>({
    open: false, mode: "add", data: { ...BLANK_SKILL },
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [iconQuery, setIconQuery] = useState("");
  const [iconResults, setIconResults] = useState<string[]>([]);
  const [searchingIcons, setSearchingIcons] = useState(false);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchSkills = useCallback(async () => {
    const { data, error } = await supabase.from("skills").select("*").order("created_at", { ascending: true });
    if (!error && data) setSkills(data as Skill[]);
    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    const load = async () => { await fetchSkills(); };
    load();
  }, [fetchSkills]);

  const iconTerm = iconQuery.trim() || modal.data.name.trim();
  const canSearchIcons = modal.open && iconTerm.length >= 2;
  // Results from an earlier, longer term are hidden instead of cleared in the effect.
  const visibleIconResults = canSearchIcons ? iconResults : [];
  const isSearchingIcons = canSearchIcons && searchingIcons;

  useEffect(() => {
    if (!canSearchIcons) return;
    const term = iconTerm;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearchingIcons(true);
      try {
        const res = await fetch(
          `https://api.iconify.design/search?query=${encodeURIComponent(term)}&prefixes=logos,devicon,simple-icons,mdi&limit=15`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const json = await res.json();
          setIconResults(Array.isArray(json.icons) ? json.icons : []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") setIconResults([]);
      } finally {
        if (!controller.signal.aborted) setSearchingIcons(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [canSearchIcons, iconTerm]);

  const openAdd = () => {
    setIconQuery("");
    setIconResults([]);
    setModal({ open: true, mode: "add", data: { ...BLANK_SKILL } });
  };
  const openEdit = (skill: Skill) => {
    setIconQuery("");
    setIconResults([]);
    setModal({ open: true, mode: "edit", data: { ...skill } });
  };
  const closeModal = () => setModal((prev) => ({ ...prev, open: false }));

  const handleSave = async () => {
    if (!modal.data.name.trim()) return;
    setSaving(true);
    if (modal.mode === "add") {
      const { error } = await supabase.from("skills").insert({
        name: modal.data.name, icon: modal.data.icon || null, level: modal.data.level, category: modal.data.category,
      });
      if (error) showToast("error", error.message);
      else { showToast("success", "Skill ditambahkan!"); await fetchSkills(); closeModal(); }
    } else {
      const { error } = await supabase.from("skills").update({
        name: modal.data.name, icon: modal.data.icon || null, level: modal.data.level, category: modal.data.category,
      }).eq("id", modal.data.id!);
      if (error) showToast("error", error.message);
      else { showToast("success", "Skill diperbarui!"); await fetchSkills(); closeModal(); }
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) showToast("error", error.message);
    else { showToast("success", "Skill dihapus!"); setSkills((prev) => prev.filter((s) => s.id !== id)); }
    setDeleting(null);
  };

  const grouped = CATEGORIES.map((cat) => ({
    title: cat,
    skills: skills.filter((s) => s.category === cat),
  }));

  return (
    <div className="space-y-6 text-bone">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium shadow-lg border ${toast.type === "success" ? "bg-pine-950 border-pine-800 text-pine-400" : "bg-red-950 border-red-800 text-red-400"}`}>
          <Icon icon={toast.type === "success" ? "solar:check-circle-bold" : "solar:close-circle-bold"} />
          {toast.message}
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-bone">Skills</h1>
          <p className="text-sm text-mist mt-0.5">Kelola daftar keahlian yang tampil di website kamu.</p>
        </div>
        <button onClick={openAdd} className="inline-flex items-center gap-2 bg-pine-400 text-coal-950 text-sm font-bold px-4 py-2.5 rounded-xl shadow-soft hover:bg-pine-300 transition w-fit">
          <Icon icon="solar:add-circle-bold" /> Add Skill
        </button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-mist gap-3">
          <Icon icon="solar:refresh-bold" className="text-2xl animate-spin" />
          <span className="text-sm">Loading skills...</span>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map((cat) => (
            <div key={cat.title} className="space-y-3">
              <p className="px-1 text-[11px] font-semibold text-coal-500 uppercase tracking-wider">{cat.title}</p>
              {cat.skills.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-coal-700 rounded-2xl text-mist text-sm">
                  No skills yet in {cat.title}. <button onClick={openAdd} className="text-pine-400 hover:text-pine-300">Add one →</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {cat.skills.map((skill) => (
                    <div key={skill.id} className="bg-coal-900 border border-coal-800 rounded-2xl shadow-soft p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-coal-800 flex items-center justify-center">
                            <Icon icon={skill.icon || "solar:widget-2-bold-duotone"} className="text-pine-400 text-lg" />
                          </div>
                          <span className="font-medium text-bone text-sm">{skill.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(skill)} className="text-mist hover:text-pine-400 p-1 transition">
                            <Icon icon="solar:pen-linear" />
                          </button>
                          <button onClick={() => handleDelete(skill.id)} disabled={deleting === skill.id} className="text-mist hover:text-red-400 p-1 transition">
                            {deleting === skill.id ? <Icon icon="solar:refresh-bold" className="animate-spin" /> : <Icon icon="solar:trash-bin-trash-linear" />}
                          </button>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-coal-950 overflow-hidden">
                        <div className="h-2 rounded-full bg-pine-500 transition-all" style={{ width: `${skill.level}%` }} />
                      </div>
                      <p className="text-[11px] text-mist mt-1.5">
                        {skill.level >= 80 ? "Advanced" : skill.level >= 60 ? "Intermediate" : "Beginner"} &middot; {skill.level}%
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-coal-900 border border-coal-800 rounded-2xl shadow-lg w-full max-w-md p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-bone">{modal.mode === "add" ? "Add Skill" : "Edit Skill"}</h2>
              <button onClick={closeModal} className="text-mist hover:text-bone transition"><Icon icon="solar:close-circle-linear" className="text-xl" /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-mist mb-1.5">Skill Name</label>
                <input type="text" placeholder="e.g. React JS" value={modal.data.name} onChange={(e) => setModal((prev) => ({ ...prev, data: { ...prev.data, name: e.target.value } }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-coal-700 bg-coal-950 text-bone text-sm focus:outline-none focus:ring-2 focus:ring-pine-500/20 focus:border-pine-500" />
              </div>
              <div className="space-y-2.5">
                <label className="block text-xs font-medium text-mist">Icon (Iconify)</label>
                <div className="flex items-center gap-3">
                  <input type="text" placeholder="e.g. logos:react, devicon:typescript" value={modal.data.icon ?? ""} onChange={(e) => setModal((prev) => ({ ...prev, data: { ...prev.data, icon: e.target.value } }))}
                    className="flex-1 px-3 py-2.5 rounded-xl border border-coal-700 bg-coal-950 text-bone text-sm focus:outline-none focus:ring-2 focus:ring-pine-500/20 focus:border-pine-500" />
                  <div className="w-10 h-10 rounded-lg bg-coal-800 border border-coal-700 flex items-center justify-center shrink-0" title={modal.data.icon || "Default icon"}>
                    <Icon icon={modal.data.icon || "solar:widget-2-bold-duotone"} className="text-pine-400 text-xl" />
                  </div>
                </div>

                {/* Automatic Icon Picker via Iconify Search API */}
                <div className="p-3 rounded-xl bg-coal-950/80 border border-coal-800 space-y-2.5">
                  <div className="relative">
                    <Icon icon="solar:magnifer-linear" className="absolute left-3 top-1/2 -translate-y-1/2 text-mist text-sm" />
                    <input
                      type="text"
                      placeholder="Cari logo otomatis (atau ketik Skill Name di atas)..."
                      value={iconQuery}
                      onChange={(e) => setIconQuery(e.target.value)}
                      className="w-full pl-8 pr-8 py-2 rounded-lg border border-coal-800 bg-coal-900 text-bone text-xs focus:outline-none focus:border-pine-500"
                    />
                    {isSearchingIcons && (
                      <Icon icon="solar:refresh-bold" className="absolute right-3 top-1/2 -translate-y-1/2 text-pine-400 text-sm animate-spin" />
                    )}
                  </div>

                  {visibleIconResults.length > 0 ? (
                    <div className="grid grid-cols-5 gap-2 max-h-36 overflow-y-auto pr-1">
                      {visibleIconResults.map((iconName) => {
                        const selected = modal.data.icon === iconName;
                        return (
                          <button
                            key={iconName}
                            type="button"
                            onClick={() => setModal((prev) => ({ ...prev, data: { ...prev.data, icon: iconName } }))}
                            title={iconName}
                            className={`flex flex-col items-center justify-center gap-1 p-2 rounded-lg border transition cursor-pointer ${
                              selected
                                ? "bg-pine-950/60 border-pine-500 text-pine-300"
                                : "bg-coal-900 border-coal-800 hover:border-coal-600 text-bone"
                            }`}
                          >
                            <Icon icon={iconName} className="text-xl" />
                            <span className="text-[9px] text-mist truncate w-full text-center">
                              {iconName.split(":")[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-coal-500 text-center py-2">
                      {isSearchingIcons
                        ? "Mencari logo..."
                        : iconTerm.length < 2
                        ? "Ketik minimal 2 huruf untuk mencari logo tech stack."
                        : "Logo tidak ditemukan. Coba kata kunci lain (misal: nextjs, python)."}
                    </p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-mist mb-1.5">Category</label>
                <select value={modal.data.category} onChange={(e) => setModal((prev) => ({ ...prev, data: { ...prev.data, category: e.target.value } }))}
                  className="w-full px-3 py-2.5 rounded-xl border border-coal-700 bg-coal-950 text-bone text-sm focus:outline-none focus:ring-2 focus:ring-pine-500/20 focus:border-pine-500">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-mist mb-1.5">Level: {modal.data.level}%</label>
                <input type="range" min={10} max={100} step={5} value={modal.data.level}
                  onChange={(e) => setModal((prev) => ({ ...prev, data: { ...prev.data, level: Number(e.target.value) } }))}
                  className="w-full accent-pine-500" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={closeModal} className="flex-1 py-2.5 rounded-xl border border-coal-700 text-sm font-medium text-mist hover:bg-coal-800 transition">Cancel</button>
              <button onClick={handleSave} disabled={saving || !modal.data.name.trim()}
                className="flex-1 py-2.5 rounded-xl bg-pine-400 text-coal-950 text-sm font-bold hover:bg-pine-300 transition disabled:opacity-60">
                {saving ? "Saving..." : modal.mode === "add" ? "Add Skill" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
