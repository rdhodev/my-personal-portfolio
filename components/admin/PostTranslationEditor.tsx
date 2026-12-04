"use client";

import { Icon } from "@iconify/react";
import dynamic from "next/dynamic";
import { setTranslation } from "@/components/admin/TranslationFields";
import type { Translations } from "@/utils/i18n/localize";

const RichTextEditor = dynamic(() => import("@/components/RichTextEditor"), {
  ssr: false,
  loading: () => (
    <div className="border border-coal-700 rounded-xl bg-coal-950 min-h-[300px] flex items-center justify-center gap-3 text-mist text-sm">
      <Icon icon="solar:refresh-bold" className="animate-spin text-xl text-pine-400" />
      Memuat editor...
    </div>
  ),
});

const LOCALE = "en";

/** English version of a blog post (the original is written in Indonesian). */
export default function PostTranslationEditor({
  value,
  onChange,
}: {
  value: Translations;
  /** A state setter: receives an updater, so the editor never writes from a stale copy. */
  onChange: (update: (prev: Translations) => Translations) => void;
}) {
  const en = value[LOCALE] ?? {};
  const set = (key: string, text: string) => onChange((prev) => setTranslation(prev, LOCALE, key, text));

  return (
    <div className="bg-coal-900 border border-dashed border-pine-800/70 rounded-2xl p-6 space-y-4">
      <div>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-pine-400 font-mono">
          <Icon icon="solar:translation-2-linear" className="text-base" />
          {"// ENGLISH VERSION"}
        </p>
        <p className="text-[11px] text-coal-500 mt-0.5">
          Opsional — tampil saat pengunjung memilih bahasa English. Field kosong memakai versi Indonesia.
        </p>
      </div>

      <input
        type="text"
        placeholder="English title..."
        value={en.title ?? ""}
        onChange={(e) => set("title", e.target.value)}
        className="w-full px-0 bg-transparent text-bone text-xl font-bold focus:outline-none placeholder:text-coal-700 border-b border-coal-800 pb-3 focus:border-pine-500/30 transition"
      />
      <textarea
        rows={2}
        placeholder="English excerpt..."
        value={en.excerpt ?? ""}
        onChange={(e) => set("excerpt", e.target.value)}
        className="w-full px-0 bg-transparent text-mist text-sm focus:outline-none placeholder:text-coal-700 resize-none border-b border-coal-800 pb-3 focus:border-pine-500/30 transition"
      />
      <RichTextEditor
        content={en.content ?? ""}
        onChange={(html) => set("content", html === "<p></p>" ? "" : html)}
        placeholder="Write the English version of the article..."
      />
    </div>
  );
}
