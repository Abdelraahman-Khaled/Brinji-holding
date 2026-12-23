import "server-only";
import type { MediaItem } from "@/components/admin/media-picker";
import type { PreviewSite } from "@/components/admin/google-preview";
import { getSettings } from "@/lib/data";
import { prisma } from "@/lib/prisma";

type MediaRow = { id: string; path: string; width: number; height: number; altEn: string; altAr: string } | null | undefined;

/** Prisma select for toMediaItem */
export const MEDIA_ITEM = { select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true } } as const;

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

/** Active writers for the author list, plus the article's current author when no longer one of them */
export async function writerOptions(currentId?: string | null) {
  const rows = await prisma.user.findMany({
    where: { OR: [{ role: "WRITER", active: true }, ...(currentId ? [{ id: currentId }] : [])] },
    orderBy: { name: "asc" },
    select: { id: true, name: true, active: true, role: true },
  });
  return rows.map((u) => ({ value: u.id, label: u.active && u.role === "WRITER" ? u.name : `${u.name} (no longer a writer)` }));
}

export async function previewSite(): Promise<PreviewSite> {
  const { siteUrl, favicon } = await getSettings();
  return { siteUrl, icon: `/site-icon/48.png?v=${favicon.version}` };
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
