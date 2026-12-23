/**
 * Site-wide meta values edited on Dashboard → SEO & Tracking.
 * Every key has a value for all languages plus optional per-language overrides;
 * the site uses the page language's value, else the "all languages" one.
 */
import { META_DESCRIPTION_MAX, META_TITLE_MAX } from "./meta-limits";

export const SITE_META_KEY = "meta";

export const META_LOCALES = ["en", "ar"] as const;
export type MetaLocale = (typeof META_LOCALES)[number];

export type MetaValue = { all: string; en: string; ar: string };

export const META_FIELDS = [
  {
    key: "headerMetaTag",
    label: "HeaderMetaTag",
    kind: "code",
    help: "Added to every page's <head>: Google Tag Manager, Meta Pixel, verification <meta> tags…",
  },
  {
    key: "bodyMetaTag",
    label: "BodyMetaTag",
    kind: "code",
    help: "Added at the start of every page's <body>, e.g. the Google Tag Manager <noscript> snippet.",
  },
  {
    key: "mainPageTitle",
    label: "MainPageTitle",
    kind: "text",
    max: META_TITLE_MAX,
    help: "Default page title, used when a page has no title of its own.",
  },
  {
    key: "siteUrl",
    label: "SiteUrl",
    kind: "url",
    max: 200,
    allOnly: true,
    help: "Public address of the site, used in canonical links, the sitemap and share links. Leave empty to use the server setting.",
  },
  {
    key: "defaultDescription",
    label: "DefaultDescription",
    kind: "textarea",
    max: META_DESCRIPTION_MAX,
    help: "Default search-engine description, used when a page has none of its own.",
  },
  {
    key: "defaultOgImage",
    label: "DefaultOGImage",
    kind: "image",
    max: 500,
    help: "Default image shown when a page is shared on social media (1200×630 recommended).",
  },
] as const;

export type MetaKey = (typeof META_FIELDS)[number]["key"];
export type MetaField = (typeof META_FIELDS)[number];
export type SiteMeta = Record<MetaKey, MetaValue>;

export const EMPTY_META_VALUE: MetaValue = { all: "", en: "", ar: "" };

export function emptySiteMeta(): SiteMeta {
  return Object.fromEntries(META_FIELDS.map((f) => [f.key, { ...EMPTY_META_VALUE }])) as SiteMeta;
}

/** Stored JSON → complete SiteMeta (missing keys / languages become "") */
export function normalizeSiteMeta(raw: unknown): SiteMeta {
  const out = emptySiteMeta();
  if (!raw || typeof raw !== "object") return out;
  for (const f of META_FIELDS) {
    const v = (raw as Record<string, Partial<MetaValue> | undefined>)[f.key];
    if (v && typeof v === "object") {
      out[f.key] = { all: String(v.all ?? ""), en: String(v.en ?? ""), ar: String(v.ar ?? "") };
    }
  }
  return out;
}

/** SiteUrl is one address for the whole site: no per-language values */
export const isAllOnly = (field: MetaField) => "allOnly" in field && field.allOnly;

/** The value for a language: its own, else the "all languages" one */
export function metaFor(value: MetaValue, locale: MetaLocale): string {
  return value[locale].trim() || value.all.trim();
}
