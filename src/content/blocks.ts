/**
 * Registry of every editable content block (page copy + page images).
 * - Keys are dotted paths ("home.newsTitle", "legal.privacy.body").
 * - Defaults come from src/content/pages.ts; a ContentBlock row overrides them.
 * - The admin "Site content" editor is generated from this list.
 */
import type { Locale } from "@/i18n/routing";
import { legalPages, pageCopy } from "./pages";
import type { ImageName } from "./images.generated";
import type { Localized } from "./types";

export type BlockKind = "text" | "textarea" | "rich";

export interface TextBlockDef {
  key: string;
  group: string;
  label: string;
  kind: BlockKind;
  defaults: Localized;
}

export interface ImageBlockDef {
  key: string;
  group: string;
  label: string;
  defaultImage: ImageName;
}

/** Admin tabs, in display order */
export const BLOCK_GROUPS: { id: string; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "holding", label: "The Holding" },
  { id: "businesses", label: "Our Businesses" },
  { id: "partners", label: "Partners" },
  { id: "news", label: "News & Media" },
  { id: "careers", label: "Careers" },
  { id: "contact", label: "Contact" },
  { id: "footer", label: "Footer" },
  { id: "legal", label: "Legal pages" },
  { id: "search", label: "Search" },
];

const RICH_KEYS = /(\.body|\.structure)$/;
const TEXTAREA_KEYS = /(heroBody|\.intro|businessesBody|businessesIndex|missionBody|visionBody)$/;

function humanize(path: string) {
  const last = path.split(".").slice(1).join(" › ");
  return last.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
}

function isLocalized(v: unknown): v is Localized {
  return typeof v === "object" && v !== null && "en" in v && "ar" in v;
}

function flatten(node: unknown, prefix: string, out: TextBlockDef[]) {
  if (isLocalized(node)) {
    const group = prefix.split(".")[0];
    const kind: BlockKind =
      prefix.startsWith("legal.") && prefix.endsWith(".body")
        ? "rich"
        : RICH_KEYS.test(prefix)
          ? "rich"
          : TEXTAREA_KEYS.test(prefix)
            ? "textarea"
            : "text";
    out.push({ key: prefix, group, label: humanize(prefix), kind, defaults: { en: node.en, ar: node.ar } });
    return;
  }
  for (const [k, v] of Object.entries(node as Record<string, unknown>)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
}

export const TEXT_BLOCKS: TextBlockDef[] = (() => {
  const out: TextBlockDef[] = [];
  flatten(pageCopy, "", out);
  flatten({ legal: legalPages }, "", out);
  return out;
})();

export const IMAGE_BLOCKS: ImageBlockDef[] = [
  { key: "home.heroImage", group: "home", label: "Hero background (cubes)", defaultImage: "hero/cubes" },
  { key: "home.businessesImage", group: "home", label: "Our Businesses band image (night, before the sunrise)", defaultImage: "sections/businesses-night" },
  { key: "home.businessesSunriseImage", group: "home", label: "Our Businesses band image (sunrise, after scrolling)", defaultImage: "sections/businesses-sunrise" },
  { key: "holding.heroImage", group: "holding", label: "Hero background", defaultImage: "hero/holding" },
  { key: "holding.warehouseImage", group: "holding", label: "Wide warehouse image", defaultImage: "sections/holding-warehouse" },
  { key: "holding.gallery1", group: "holding", label: "Gallery image 1", defaultImage: "gallery/warehouse-interior" },
  { key: "holding.gallery2", group: "holding", label: "Gallery image 2", defaultImage: "gallery/warehouse-aerial" },
  { key: "holding.gallery3", group: "holding", label: "Gallery image 3", defaultImage: "gallery/warehouse-sunset" },
  { key: "businesses.heroImage", group: "businesses", label: "Hero background (cubes)", defaultImage: "hero/cubes" },
  { key: "partners.heroImage", group: "partners", label: "Hero background", defaultImage: "hero/partners" },
  { key: "news.heroImage", group: "news", label: "Hero background", defaultImage: "hero/news" },
  { key: "careers.heroImage", group: "careers", label: "Hero background", defaultImage: "hero/careers" },
  { key: "contact.heroImage", group: "contact", label: "Hero background", defaultImage: "hero/contact" },
  { key: "search.heroImage", group: "search", label: "Hero background", defaultImage: "hero/news" },
  { key: "legal.privacy.heroImage", group: "legal", label: "Privacy Policy hero background", defaultImage: "hero/holding" },
  { key: "legal.terms.heroImage", group: "legal", label: "Terms of Service hero background", defaultImage: "hero/holding" },
  { key: "legal.cookies.heroImage", group: "legal", label: "Cookie notice hero background", defaultImage: "hero/holding" },
];

export type ImageBlockKey = (typeof IMAGE_BLOCKS)[number]["key"];

const TEXT_KEYS = new Set(TEXT_BLOCKS.map((b) => b.key));
const IMAGE_KEYS = new Set(IMAGE_BLOCKS.map((b) => b.key));

export function isTextBlockKey(key: string) {
  return TEXT_KEYS.has(key);
}
export function isImageBlockKey(key: string) {
  return IMAGE_KEYS.has(key);
}

export function textDefault(key: string, locale: Locale) {
  return TEXT_BLOCKS.find((b) => b.key === key)?.defaults[locale] ?? "";
}
