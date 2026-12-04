import type { Locale } from "./dictionaries";

/** Per-locale overrides for a row's text columns, stored in its `translations` jsonb column. */
export type Translations = Partial<Record<Locale, Record<string, string>>>;

/** Returns the row with its translated fields for `locale`; empty translations fall back to the original. */
export function localize<T extends { translations?: Translations | null }>(row: T, locale: Locale): T {
  const tr = row.translations?.[locale];
  if (!tr) return row;
  const out: Record<string, unknown> = { ...row };
  for (const [key, value] of Object.entries(tr)) {
    if (key in row && typeof value === "string" && value.trim()) out[key] = value;
  }
  return out as T;
}

/** Keeps only the given fields of each locale, e.g. to avoid sending a post's full body to a list page. */
export function pickTranslations(tr: Translations | null | undefined, keys: string[]): Translations {
  const out: Translations = {};
  for (const [locale, fields] of Object.entries(tr ?? {}) as [Locale, Record<string, string>][]) {
    out[locale] = Object.fromEntries(Object.entries(fields).filter(([k]) => keys.includes(k)));
  }
  return out;
}

// Month names and date words as written in the admin, mapped to the other language.
const EN_TO_ID: Record<string, string> = {
  January: "Januari", February: "Februari", March: "Maret", May: "Mei", June: "Juni", July: "Juli",
  August: "Agustus", October: "Oktober", December: "Desember",
  Aug: "Agu", Oct: "Okt", Dec: "Des",
  Present: "Sekarang", "min read": "menit baca",
};
const ID_TO_EN: Record<string, string> = {
  Januari: "January", Februari: "February", Maret: "March", Mei: "May", Juni: "June", Juli: "July",
  Agustus: "August", Oktober: "October", Desember: "December",
  Agu: "Aug", Agt: "Aug", Okt: "Oct", Des: "Dec",
  Sekarang: "Present", "Saat ini": "Present", "menit baca": "min read",
};

function wordReplacer(map: Record<string, string>) {
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  const re = new RegExp(`\\b(${keys.join("|")})\\b`, "g");
  return (text: string) => text.replace(re, (m) => map[m]);
}
const toId = wordReplacer(EN_TO_ID);
const toEn = wordReplacer(ID_TO_EN);

/** Translates month names, "Present" and "min read" in short date-like text such as "Aug 2025 — Present". */
export function localizeDateText(text: string, locale: Locale): string {
  return locale === "id" ? toId(text) : toEn(text);
}
