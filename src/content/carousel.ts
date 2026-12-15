/**
 * Home "Companies carousel": which companies it shows, in what order, and how fast it moves.
 * Edited on Dashboard → Site content → Home → Companies carousel; stored in SiteSetting "companiesCarousel".
 * Companies added later (not in the saved list yet) join at the end, shown.
 */
export const CAROUSEL_KEY = "companiesCarousel";
export const CAROUSEL_DEFAULT_SECONDS = 2.5;
export const CAROUSEL_MIN_SECONDS = 1.5;
export const CAROUSEL_MAX_SECONDS = 15;

export type CarouselItem = { id: string; show: boolean };
export type CarouselValue = { items: CarouselItem[]; seconds: number };

/** Stored JSON → a valid value, or null when nothing was saved yet */
export function normalizeCarousel(raw: unknown): CarouselValue | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as { items?: unknown; seconds?: unknown };
  const items = Array.isArray(v.items)
    ? v.items.filter((i): i is CarouselItem => !!i && typeof i === "object" && typeof (i as CarouselItem).id === "string").map((i) => ({ id: i.id, show: i.show !== false }))
    : [];
  const s = typeof v.seconds === "number" && Number.isFinite(v.seconds) ? v.seconds : CAROUSEL_DEFAULT_SECONDS;
  return { items, seconds: Math.min(CAROUSEL_MAX_SECONDS, Math.max(CAROUSEL_MIN_SECONDS, s)) };
}

/**
 * Every company, in carousel order, with its show flag. The first one starts in the middle; the last one
 * sits above it. Without a saved order this reproduces the design's start (SAWAB in the middle,
 * B2B Syria above, Top Brands below): the Companies order with the second company moved to the end.
 */
export function arrangeCarousel<T extends { id: string }>(companies: T[], saved: CarouselValue | null): (T & { show: boolean })[] {
  if (!saved || saved.items.length === 0) {
    const ordered = companies.length > 2 ? [companies[0], ...companies.slice(2), companies[1]] : companies;
    return ordered.map((c) => ({ ...c, show: true }));
  }
  const byId = new Map(companies.map((c) => [c.id, c]));
  const out: (T & { show: boolean })[] = [];
  for (const item of saved.items) {
    const c = byId.get(item.id);
    if (!c) continue; // company deleted since
    out.push({ ...c, show: item.show });
    byId.delete(item.id);
  }
  for (const c of byId.values()) out.push({ ...c, show: true });
  return out;
}
