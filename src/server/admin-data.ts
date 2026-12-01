import "server-only";
import type { MediaItem } from "@/components/admin/media-picker";

type MediaRow = { id: string; path: string; width: number; height: number; altEn: string; altAr: string } | null | undefined;

export function toMediaItem(m: MediaRow): MediaItem | null {
  return m ? { id: m.id, path: m.path, width: m.width, height: m.height, altEn: m.altEn, altAr: m.altAr } : null;
}

/** translations rows → { en: {...}, ar: {...} } with empty strings for missing fields */
export function byLocale<K extends string>(
  rows: ({ locale: string } & Partial<Record<K, unknown>>)[],
  fields: readonly K[],
): { en: Record<K, string>; ar: Record<K, string> } {
  const empty = () => Object.fromEntries(fields.map((f) => [f, ""])) as Record<K, string>;
  const out = { en: empty(), ar: empty() };
  for (const row of rows) {
    if (row.locale !== "en" && row.locale !== "ar") continue;
    for (const f of fields) {
      const v = row[f];
      out[row.locale][f] = v == null ? "" : String(v);
    }
  }
  return out;
}

export const COUNTRY_OPTIONS = [
  { value: "syria", label: "Syria" },
  { value: "turkiye", label: "Türkiye" },
  { value: "uae", label: "UAE" },
];

export const countryLabel = (c: string | null | undefined) => COUNTRY_OPTIONS.find((o) => o.value === c)?.label ?? "-";

export function formatAdminDate(d: Date | null | undefined) {
  if (!d) return "-";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
}
