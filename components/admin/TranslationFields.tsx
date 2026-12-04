"use client";

import { Icon } from "@iconify/react";
import type { Locale } from "@/utils/i18n/dictionaries";
import type { Translations } from "@/utils/i18n/localize";

export interface TranslationField {
  key: string;
  label: string;
  multiline?: boolean;
  rows?: number;
}

const LOCALE_LABEL: Record<Locale, string> = {
  en: "English",
  id: "Bahasa Indonesia",
};

/** Sets one translated field, returning a new translations object. */
export function setTranslation(tr: Translations | null | undefined, locale: Locale, key: string, value: string): Translations {
  return { ...tr, [locale]: { ...tr?.[locale], [key]: value } };
}

const INPUT =
  "w-full px-3 py-2.5 rounded-xl border border-coal-700 bg-coal-950 text-bone text-sm focus:outline-none focus:ring-2 focus:ring-pine-500/20 focus:border-pine-500 placeholder:text-coal-600";

interface TranslationFieldsProps {
  locale: Locale;
  fields: TranslationField[];
  value: Translations | null | undefined;
  onChange: (next: Translations) => void;
  /** Original values, shown as placeholders. */
  source?: object;
}

export default function TranslationFields({ locale, fields, value, onChange, source }: TranslationFieldsProps) {
  const original = (source ?? {}) as Record<string, unknown>;
  return (
    <div className="rounded-xl border border-dashed border-pine-800/70 bg-pine-950/10 p-4 space-y-3">
      <div>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-pine-400">
          <Icon icon="solar:translation-2-linear" className="text-base" />
          Versi {LOCALE_LABEL[locale]}
        </p>
        <p className="text-[11px] text-coal-500 mt-0.5">Opsional — kosongkan untuk memakai teks asli.</p>
      </div>
      {fields.map((f) => {
        const props = {
          value: value?.[locale]?.[f.key] ?? "",
          placeholder: typeof original[f.key] === "string" ? (original[f.key] as string) : "",
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            onChange(setTranslation(value, locale, f.key, e.target.value)),
        };
        return (
          <div key={f.key}>
            <label className="block text-xs font-medium text-mist mb-1.5">{f.label}</label>
            {f.multiline ? (
              <textarea rows={f.rows ?? 3} {...props} className={`${INPUT} resize-none`} />
            ) : (
              <input type="text" {...props} className={INPUT} />
            )}
          </div>
        );
      })}
    </div>
  );
}
