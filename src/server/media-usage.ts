import "server-only";
import { prisma } from "@/lib/prisma";
import { loadPageSeo, loadSiteMeta, SETTINGS_KEY } from "@/lib/data";
import { SEO_PAGES } from "@/content/page-seo";
import { IMAGE_BLOCKS } from "@/content/blocks";
import { images } from "@/content/images.generated";

/**
 * Where each media item is used, as readable labels ("Company logo: Top Brands"). An image with any
 * use cannot be deleted. Pass ids to check a few items, or nothing for the whole library.
 */
export async function mediaUsage(ids?: string[]): Promise<Map<string, string[]>> {
  const idFilter = ids ? { in: ids } : undefined;
  const [rows, settings, meta, pageSeo, richText, customBlocks] = await Promise.all([
    prisma.media.findMany({
      where: idFilter ? { id: idFilter } : undefined,
      select: {
        id: true,
        path: true,
        companyLogos: { select: { name: true } },
        partnerLogos: { select: { name: true } },
        postCovers: { select: { translations: { select: { title: true }, take: 1 } } },
        postOgImages: { select: { translations: { select: { title: true }, take: 1 } } },
        contentBlocks: { select: { key: true } },
        userPhotos: { select: { name: true } },
      },
    }),
    prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } }),
    loadSiteMeta(),
    loadPageSeo(),
    prisma.postTranslation.findMany({ select: { title: true, contentHtml: true } }),
    prisma.contentBlock.findMany({ where: { mediaId: { not: null } }, select: { key: true } }),
  ]);
  // Design images (public/images) are shown by Site content fields that still use their original image
  const replaced = new Set(customBlocks.map((b) => b.key));
  const originals = new Map<string, string[]>();
  for (const b of IMAGE_BLOCKS) {
    if (replaced.has(b.key)) continue;
    const src = images[b.defaultImage].src;
    originals.set(src, [...(originals.get(src) ?? []), b.label]);
  }

  const { ogImageId: legacyOg, logoId, faviconId } = (settings?.value ?? {}) as { ogImageId?: string; logoId?: string; faviconId?: string };
  const defaultOgPaths = new Set(Object.values(meta.defaultOgImage).filter(Boolean));
  const pageLabel = new Map<string, string>(SEO_PAGES.map((p) => [p.id, p.title]));
  const blockLabel = new Map<string, string>(IMAGE_BLOCKS.map((b) => [b.key, b.label]));

  const out = new Map<string, string[]>();
  for (const m of rows) {
    const uses: string[] = [];
    for (const c of m.companyLogos) uses.push(`Company logo: ${c.name}`);
    for (const p of m.partnerLogos) uses.push(`Partner logo: ${p.name}`);
    for (const p of m.postCovers) uses.push(`News cover: ${p.translations[0]?.title ?? "post"}`);
    for (const p of m.postOgImages) uses.push(`News share image: ${p.translations[0]?.title ?? "post"}`);
    for (const key of new Set(m.contentBlocks.map((b) => b.key))) uses.push(`Site content: ${blockLabel.get(key) ?? key}`);
    for (const label of originals.get(m.path) ?? []) uses.push(`Site content: ${label} (original design image)`);
    for (const u of m.userPhotos) uses.push(`Author photo: ${u.name}`);
    if (logoId === m.id) uses.push("Site logo (Settings)");
    if (faviconId === m.id) uses.push("Site icon (Settings)");
    if (legacyOg === m.id || defaultOgPaths.has(m.path)) uses.push("Default share image (SEO & Tracking)");
    for (const [page, seo] of Object.entries(pageSeo)) {
      if (seo.ogImageId === m.id) uses.push(`Share image: ${pageLabel.get(page) ?? page} page`);
    }
    for (const t of richText) if (t.contentHtml?.includes(m.path)) uses.push(`Inside news text: ${t.title}`);
    out.set(m.id, uses);
  }
  return out;
}
