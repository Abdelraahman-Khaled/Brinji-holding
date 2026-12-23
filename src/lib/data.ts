/**
 * Public data access (Server Components only).
 *
 * Every exported getter reads through a `'use cache'` function tagged per model, so pages are
 * prerendered as static HTML at `next build` (the build needs the database: see the Dockerfile)
 * and the router can prefetch them whole. Admin Server Actions expire those tags with
 * `updateTag()`, which regenerates the affected pages on the next request.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "@/i18n/routing";
import { prisma } from "@/lib/prisma";
import { TAGS } from "@/lib/cache-tags";
import { IMAGE_BLOCKS, TEXT_BLOCKS, type ImageBlockKey } from "@/content/blocks";
import { pageCopy, legalPages, type LegalPageKey } from "@/content/pages";
import { images } from "@/content/images.generated";
import type { CountryKey, Localized, SiteImage } from "@/content/types";
import type { Country, Locale as DbLocale } from "@/generated/prisma/enums";
import { metaFor, normalizeSiteMeta, SITE_META_KEY, type MetaKey, type SiteMeta } from "@/lib/site-meta";
import { faqItems, type FaqItem } from "@/lib/faq";
import { firstWaitingDay, onSite, scheduled } from "@/lib/publish-date";
import { SITE_URL } from "@/lib/site";
import { renderArticle, type TocItem } from "@/lib/article";
import { clipText, META_DESCRIPTION_MAX } from "@/lib/meta-limits";
import { arrangeCarousel, CAROUSEL_DEFAULT_SECONDS, CAROUSEL_KEY, normalizeCarousel, type CarouselValue } from "@/content/carousel";
import { normalizePageSeo, PAGE_SEO_KEY, SEO_PAGES, type PageSeoValue, type SeoPageDef, type SeoPageId } from "@/content/page-seo";

export const COUNTRY_KEYS: CountryKey[] = ["syria", "turkiye", "uae"];

/* -------------------------------------------------------------------------- */
/* Types returned to components (already localised)                           */
/* -------------------------------------------------------------------------- */
export interface Company {
  id: string;
  slug: string;
  name: string;
  logo: SiteImage;
  country: CountryKey;
  filterKey: string;
  filterLabel: string;
  activity: string;
  location: string;
  headline: string;
  description: string;
  website?: string;
}

export interface Partner {
  slug: string;
  name: string;
  logo: SiteImage;
  website: string;
  countries: CountryKey[];
  description: string;
}

export interface TimelineItem {
  year: number;
  title: string;
  description: string;
  inHero: boolean;
}

export interface Office {
  id: string;
  country: CountryKey;
  name: string;
  address: string;
  phone: string;
  mapQuery: string;
}

export interface Department {
  slug: string;
  name: string;
}

export interface PostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  cover: SiteImage;
  publishedAt: string;
  companySlug?: string;
  companyName?: string;
  country?: CountryKey;
  /** Missing on articles published before authors existed */
  author?: PostAuthor;
}

/** Who signed an article */
export interface PostAuthor {
  name: string;
  photo: SiteImage | null;
  /** Address of their public page */
  slug?: string;
}

export interface Author {
  id: string;
  slug: string;
  name: string;
  bio: string;
  photo: SiteImage | null;
}

export interface Post extends PostSummary {
  updatedAt: string;
  contentHtml: string;
  /** The H2 headings of the text */
  toc: TocItem[];
  faq: FaqItem[];
  seoTitle: string;
  seoDescription: string;
  ogImage: SiteImage;
  /** slug of the same post in every locale (hreflang + language switcher) */
  slugs: Localized;
}

export interface JobSummary {
  id: string;
  refCode: string;
  slug: string;
  title: string;
  city: string;
  company: string;
  companyName: string;
  companyCountry?: CountryKey;
  department: string;
  departmentName: string;
  summary: string;
  employmentType: string;
  publishedAt: string;
  closesAt?: string;
}

export interface Job extends JobSummary {
  descriptionHtml: string;
  seoTitle: string;
  seoDescription: string;
  status: "PUBLISHED" | "CLOSED" | "DRAFT";
  slugs: Localized;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface SiteSettings {
  phone: string;
  email: string;
  socials: { facebook?: string; instagram?: string; linkedin?: string; x?: string; youtube?: string };
  seoTitle: Localized;
  seoDescription: Localized;
  ogImage: Record<Locale, SiteImage | null>;
  /** Public address without a trailing slash: SEO & Tracking → SiteUrl, else the SITE_URL env */
  siteUrl: string;
  /** Settings → Branding, else the original logo */
  logo: SiteImage;
  /** Source of the tab icon; `version` changes with it */
  favicon: { src: string; version: string };
  /** Raw HTML from SEO & Tracking, injected into <head> / the start of <body> */
  headerTags: Localized;
  bodyTags: Localized;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */
type MediaRow = { path: string; width: number; height: number; altEn: string; altAr: string } | null;

const FALLBACK_IMAGE: SiteImage = images["brand/brinji-logo"];

export function mediaToImage(media: MediaRow | undefined, locale: Locale, fallback: SiteImage = FALLBACK_IMAGE): SiteImage {
  if (!media) return fallback;
  return {
    src: media.path,
    width: media.width,
    height: media.height,
    alt: (locale === "ar" ? media.altAr : media.altEn) || undefined,
  };
}

/** Translation for `locale`, falling back to any other locale */
function pick<T extends { locale: DbLocale }>(rows: T[], locale: Locale): T | undefined {
  return rows.find((r) => r.locale === locale) ?? rows[0];
}

const toFilterKey = (label: string) => label.toLowerCase().trim().replace(/\s+/g, "-");

const MEDIA_SELECT = { select: { path: true, width: true, height: true, altEn: true, altAr: true } } as const;

/* -------------------------------------------------------------------------- */
/* Settings                                                                    */
/* -------------------------------------------------------------------------- */
const SETTINGS_DEFAULTS = {
  phone: "+963 980 001 828",
  email: "",
  socials: {},
  seoTitle: { en: "Brinji Holding: a holding company with a long-term vision", ar: "برنجي القابضة: شركة قابضة برؤية طويلة الأمد" },
  seoDescription: {
    en: "Family-owned holding company founded in 1998: food and beverage manufacturing, FMCG distribution, marketing and healthcare in Syria, Türkiye and the UAE.",
    ar: "شركة عائلية قابضة تأسست عام 1998 تضم شركات متخصصة في تصنيع الأغذية والمشروبات وتوزيع السلع الاستهلاكية والتسويق والرعاية الصحية في سوريا وتركيا والإمارات.",
  },
  ogImageId: null as string | null,
  logoId: null as string | null,
  faviconId: null as string | null,
};

export type SettingsRecord = typeof SETTINGS_DEFAULTS;
export const SETTINGS_KEY = "site";

/**
 * SEO & Tracking values. Title, description and share image used to live on the Settings
 * page: when their key was never saved here, the old values (or the defaults) fill it in.
 */
export async function loadSiteMeta(): Promise<SiteMeta> {
  const [siteRow, metaRow] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } }),
    prisma.siteSetting.findUnique({ where: { key: SITE_META_KEY } }),
  ]);
  const legacy = { ...SETTINGS_DEFAULTS, ...((siteRow?.value as Partial<SettingsRecord> | null) ?? {}) };
  const meta = normalizeSiteMeta(metaRow?.value);
  const stored = (metaRow?.value ?? {}) as Record<string, unknown>;
  if (!("mainPageTitle" in stored)) meta.mainPageTitle = { all: "", en: legacy.seoTitle.en, ar: legacy.seoTitle.ar };
  if (!("defaultDescription" in stored)) meta.defaultDescription = { all: "", en: legacy.seoDescription.en, ar: legacy.seoDescription.ar };
  if (!("defaultOgImage" in stored) && legacy.ogImageId) {
    const og = await prisma.media.findUnique({ where: { id: legacy.ogImageId }, select: { path: true } });
    if (og) meta.defaultOgImage = { all: og.path, en: "", ar: "" };
  }
  return meta;
}

async function imageFromPath(path: string, locale: Locale): Promise<SiteImage | null> {
  if (!path) return null;
  const media = await prisma.media.findFirst({ where: { path }, ...MEDIA_SELECT });
  return media ? mediaToImage(media, locale) : { src: path, width: 1200, height: 630 };
}

async function cachedSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings, TAGS.media);
  cacheLife("max");
  const [row, meta] = await Promise.all([prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } }), loadSiteMeta()]);
  const value = { ...SETTINGS_DEFAULTS, ...((row?.value as Partial<SettingsRecord> | null) ?? {}) };
  const byLocale = (key: MetaKey, fallback?: Localized): Localized => ({
    en: metaFor(meta[key], "en") || fallback?.en || "",
    ar: metaFor(meta[key], "ar") || fallback?.ar || "",
  });
  const brandingIds = [value.logoId, value.faviconId].filter((id): id is string => !!id);
  const [ogEn, ogAr, branding] = await Promise.all([
    imageFromPath(metaFor(meta.defaultOgImage, "en"), "en"),
    imageFromPath(metaFor(meta.defaultOgImage, "ar"), "ar"),
    brandingIds.length ? prisma.media.findMany({ where: { id: { in: brandingIds } }, select: { id: true, path: true, width: true, height: true } }) : [],
  ]);
  const logo = branding.find((m) => m.id === value.logoId);
  const favicon = branding.find((m) => m.id === value.faviconId);
  return {
    phone: value.phone,
    email: value.email,
    socials: value.socials,
    seoTitle: byLocale("mainPageTitle", SETTINGS_DEFAULTS.seoTitle),
    seoDescription: byLocale("defaultDescription", SETTINGS_DEFAULTS.seoDescription),
    ogImage: { en: ogEn, ar: ogAr },
    siteUrl: (meta.siteUrl.all.trim() || SITE_URL).replace(/\/+$/, ""),
    // No alt of its own: every place that shows the logo names the company
    logo: logo ? { src: logo.path, width: logo.width, height: logo.height } : images["brand/brinji-logo"],
    favicon: favicon ? { src: favicon.path, version: favicon.id } : { src: "/brand/icon.svg", version: "default" },
    headerTags: byLocale("headerMetaTag"),
    bodyTags: byLocale("bodyMetaTag"),
  };
}

export async function getSettings(): Promise<SiteSettings> {
  return cachedSettings();
}

/** Public site address (no trailing slash) */
export async function getSiteUrl(): Promise<string> {
  return (await getSettings()).siteUrl;
}

/* -------------------------------------------------------------------------- */
/* Per-page SEO (Site content → SEO)                                            */
/* -------------------------------------------------------------------------- */
/** Saved values for every page (empty fields = use the defaults in page-seo.ts) */
export async function loadPageSeo(): Promise<Record<SeoPageId, PageSeoValue>> {
  const row = await prisma.siteSetting.findUnique({ where: { key: PAGE_SEO_KEY } });
  return normalizePageSeo(row?.value);
}

async function cachedPageSeo() {
  "use cache";
  cacheTag(TAGS.settings, TAGS.media);
  cacheLife("max");
  const pages = await loadPageSeo();
  const ids = [...new Set(Object.values(pages).map((p) => p.ogImageId).filter(Boolean))];
  const rows = ids.length ? await prisma.media.findMany({ where: { id: { in: ids } }, select: { id: true, ...MEDIA_SELECT.select } }) : [];
  return { pages, media: Object.fromEntries(rows.map((r) => [r.id, r])) };
}

export interface PageSeo {
  title: string;
  description: string;
  keywords: string[];
  headerTag: string;
  bodyTag: string;
  /** Share image chosen in the dashboard, else the page's branded one; null = the site-wide default */
  image: SiteImage | null;
}

export async function getPageSeo(locale: Locale, id: SeoPageId): Promise<PageSeo> {
  const { pages, media } = await cachedPageSeo();
  const saved = pages[id];
  const def: SeoPageDef = SEO_PAGES.find((p) => p.id === id)!;
  const custom = media[saved.ogImageId];
  return {
    title: saved.title[locale].trim() || def.defaults.title[locale],
    description: saved.description[locale].trim() || def.defaults.description[locale],
    keywords: saved.keywords[locale].split(/[,،]/).map((k) => k.trim()).filter(Boolean),
    headerTag: saved.headerTag,
    bodyTag: saved.bodyTag,
    image: custom ? mediaToImage(custom, locale) : (def.ogImage ?? null),
  };
}

/* -------------------------------------------------------------------------- */
/* Page copy & images                                                          */
/* -------------------------------------------------------------------------- */
type DeepLocalized<T> = T extends Localized ? string : { [K in keyof T]: DeepLocalized<T[K]> };

function isLocalized(value: unknown): value is Localized {
  return typeof value === "object" && value !== null && "en" in value && "ar" in value;
}

function resolveCopy<T>(node: T, locale: Locale, overrides: Map<string, string>, prefix = ""): DeepLocalized<T> {
  if (isLocalized(node)) return (overrides.get(prefix) ?? node[locale]) as DeepLocalized<T>;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    out[key] = resolveCopy(value, locale, overrides, prefix ? `${prefix}.${key}` : key);
  }
  return out as DeepLocalized<T>;
}

async function cachedBlocks(locale: Locale) {
  "use cache";
  cacheTag(TAGS.content, TAGS.media);
  cacheLife("max");
  const rows = await prisma.contentBlock.findMany({
    where: { locale },
    select: { key: true, value: true, media: MEDIA_SELECT },
  });
  return rows;
}

export async function getPageCopy(locale: Locale) {
  const rows = await cachedBlocks(locale);
  const overrides = new Map<string, string>();
  const known = new Set(TEXT_BLOCKS.map((b) => b.key));
  for (const r of rows) if (known.has(r.key) && r.value.trim() !== "") overrides.set(r.key, r.value);
  return resolveCopy(pageCopy, locale, overrides);
}

export async function getLegalPage(locale: Locale, key: LegalPageKey) {
  const rows = await cachedBlocks(locale);
  const overrides = new Map<string, string>();
  for (const r of rows) if (r.key.startsWith(`legal.${key}.`) && r.value.trim() !== "") overrides.set(r.key, r.value);
  const page = resolveCopy(legalPages[key], locale, overrides, `legal.${key}`);
  return { title: page.title, body: page.body };
}

/** Alt text of the design images (public/images) that are registered in the media library, by path */
async function cachedDesignImageAlts(): Promise<Record<string, { altEn: string; altAr: string }>> {
  "use cache";
  cacheTag(TAGS.media);
  cacheLife("max");
  const rows = await prisma.media.findMany({ where: { path: { startsWith: "/images/" } }, select: { path: true, altEn: true, altAr: true } });
  return Object.fromEntries(rows.map((r) => [r.path, { altEn: r.altEn, altAr: r.altAr }]));
}

/**
 * Page images: AR falls back to the EN image, which falls back to the static default. A default design
 * image takes the alt text saved on it in the media library, if it is there.
 */
export async function getPageImages(locale: Locale): Promise<Record<ImageBlockKey, SiteImage>> {
  const [own, en, alts] = await Promise.all([cachedBlocks(locale), locale === "en" ? null : cachedBlocks("en"), cachedDesignImageAlts()]);
  const find = (rows: Awaited<ReturnType<typeof cachedBlocks>> | null, key: string) =>
    rows?.find((r) => r.key === key && r.media)?.media ?? null;
  const out = {} as Record<ImageBlockKey, SiteImage>;
  for (const def of IMAGE_BLOCKS) {
    const media = find(own, def.key) ?? find(en, def.key);
    const fallback: SiteImage = images[def.defaultImage];
    const lib = alts[fallback.src];
    const alt = (locale === "ar" ? lib?.altAr : lib?.altEn) || fallback.alt;
    out[def.key as ImageBlockKey] = mediaToImage(media, locale, alt ? { ...fallback, alt } : fallback);
  }
  return out;
}

/* -------------------------------------------------------------------------- */
/* Companies & partners                                                        */
/* -------------------------------------------------------------------------- */
async function cachedCompanies(locale: Locale): Promise<Company[]> {
  "use cache";
  cacheTag(TAGS.companies, TAGS.media);
  cacheLife("max");
  const rows = await prisma.company.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { translations: true, logo: MEDIA_SELECT },
  });
  return rows.map((c) => {
    const t = pick(c.translations, locale);
    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      logo: mediaToImage(c.logo, locale),
      country: c.country as CountryKey,
      filterKey: toFilterKey(c.filterLabel),
      filterLabel: c.filterLabel,
      activity: t?.activity ?? "",
      location: t?.location ?? "",
      headline: t?.headline ?? c.name,
      description: t?.description ?? "",
      website: c.website ?? undefined,
    };
  });
}

export async function getCompanies(locale: Locale): Promise<Company[]> {
  return cachedCompanies(locale);
}

/** Saved carousel settings (null = never saved: design default) */
export async function loadCarousel(): Promise<CarouselValue | null> {
  const row = await prisma.siteSetting.findUnique({ where: { key: CAROUSEL_KEY } });
  return normalizeCarousel(row?.value);
}

async function cachedCarousel() {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("max");
  return loadCarousel();
}

/** Home "Companies carousel": the companies it shows, in order, and the time each stays in the middle */
export async function getCompaniesCarousel(locale: Locale): Promise<{ companies: Company[]; intervalMs: number }> {
  const [companies, saved] = await Promise.all([getCompanies(locale), cachedCarousel()]);
  return {
    companies: arrangeCarousel(companies, saved)
      .filter((c) => c.show)
      .map((c) => companies.find((x) => x.id === c.id)!),
    intervalMs: Math.round((saved?.seconds ?? CAROUSEL_DEFAULT_SECONDS) * 1000),
  };
}

export async function getCompany(locale: Locale, slug: string): Promise<Company | null> {
  const list = await getCompanies(locale);
  return list.find((c) => c.slug === slug) ?? null;
}

/** Company chips shown in the News / Partners filter, in the XD order (other companies stay under "All"). */
const FILTER_CHIPS = ["b2b", "b2d", "b2b-pharma", "top-brands", "b2m"];

/** Filter chips: companies sharing a label (B2B Syria/Türkiye/UAE) collapse into one */
export async function getCompanyFilters(locale: Locale): Promise<FilterOption[]> {
  const list = await getCompanies(locale);
  const seen = new Map<string, string>();
  for (const c of list) if (!seen.has(c.filterKey)) seen.set(c.filterKey, c.filterLabel);
  return FILTER_CHIPS.filter((key) => seen.has(key)).map((value) => ({ value, label: seen.get(value)! }));
}

async function companyIdsForFilter(locale: Locale, filterKey?: string): Promise<string[] | null> {
  if (!filterKey) return null;
  const list = await getCompanies(locale);
  return list.filter((c) => c.filterKey === filterKey).map((c) => c.id);
}

function asCountry(value?: string): Country | undefined {
  return COUNTRY_KEYS.includes(value as CountryKey) ? (value as Country) : undefined;
}

async function cachedPartners(locale: Locale, country: Country | undefined, companyIds: string[] | null): Promise<Partner[]> {
  "use cache";
  cacheTag(TAGS.partners, TAGS.companies, TAGS.media);
  cacheLife("max");
  const rows = await prisma.partner.findMany({
    where: {
      ...(country ? { countries: { has: country } } : {}),
      ...(companyIds ? { companies: { some: { id: { in: companyIds } } } } : {}),
    },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { translations: true, logo: MEDIA_SELECT },
  });
  return rows.map((p) => ({
    slug: p.slug,
    name: p.name,
    logo: mediaToImage(p.logo, locale),
    website: p.website,
    countries: p.countries as CountryKey[],
    description: pick(p.translations, locale)?.description ?? "",
  }));
}

export async function getPartners(locale: Locale, filters: { country?: string; company?: string } = {}): Promise<Partner[]> {
  const ids = await companyIdsForFilter(locale, filters.company);
  if (ids && ids.length === 0) return [];
  return cachedPartners(locale, asCountry(filters.country), ids);
}

/* -------------------------------------------------------------------------- */
/* Timeline, offices, departments                                              */
/* -------------------------------------------------------------------------- */
async function cachedTimeline(locale: Locale): Promise<TimelineItem[]> {
  "use cache";
  cacheTag(TAGS.timeline);
  cacheLife("max");
  const rows = await prisma.timelineEvent.findMany({
    orderBy: [{ order: "asc" }, { year: "asc" }],
    include: { translations: true },
  });
  return rows.map((e) => {
    const t = pick(e.translations, locale);
    return { year: e.year, title: t?.title ?? "", description: t?.description ?? "", inHero: e.inHero };
  });
}

export async function getTimeline(locale: Locale) {
  return cachedTimeline(locale);
}

async function cachedOffices(locale: Locale): Promise<Office[]> {
  "use cache";
  cacheTag(TAGS.offices);
  cacheLife("max");
  const rows = await prisma.office.findMany({ orderBy: [{ order: "asc" }], include: { translations: true } });
  return rows.map((o) => {
    const t = pick(o.translations, locale);
    return { id: o.id, country: o.country as CountryKey, name: t?.name ?? "", address: t?.address ?? "", phone: o.phone, mapQuery: o.mapQuery };
  });
}

export async function getOffices(locale: Locale) {
  return cachedOffices(locale);
}

async function cachedDepartments(locale: Locale): Promise<Department[]> {
  "use cache";
  cacheTag(TAGS.departments);
  cacheLife("max");
  const rows = await prisma.department.findMany({ orderBy: [{ order: "asc" }], include: { translations: true } });
  return rows.map((d) => ({ slug: d.slug, name: pick(d.translations, locale)?.name ?? d.slug }));
}

export async function getDepartments(locale: Locale) {
  return cachedDepartments(locale);
}

/* -------------------------------------------------------------------------- */
/* News                                                                        */
/* -------------------------------------------------------------------------- */
const AUTHOR_SELECT = { id: true, name: true, slug: true, photo: MEDIA_SELECT, translations: true } as const;

const POST_INCLUDE = {
  translations: true,
  cover: MEDIA_SELECT,
  company: { select: { slug: true, name: true } },
  author: { select: AUTHOR_SELECT },
} as const;

type PostRow = Awaited<ReturnType<typeof prisma.post.findFirst<{ include: typeof POST_INCLUDE }>>>;

function summarizePost(p: NonNullable<PostRow>, locale: Locale): PostSummary {
  const t = pick(p.translations, locale);
  return {
    id: p.id,
    slug: t?.slug ?? p.id,
    title: t?.title ?? "",
    excerpt: t?.excerpt ?? "",
    cover: mediaToImage(p.cover, locale, images["news/b2b-food-expo"]),
    publishedAt: (p.publishedAt ?? p.createdAt).toISOString(),
    companySlug: p.company?.slug,
    companyName: p.company?.name,
    country: (p.country as CountryKey | null) ?? undefined,
    ...(p.author ? { author: toPostAuthor(p.author, locale) } : {}),
  };
}

/**
 * Articles visitors can see now. While others wait for their day, the lists and pages are checked again every
 * minute, so each one appears by itself; otherwise they stay cached until something is saved.
 */
async function livePosts() {
  const tomorrow = firstWaitingDay();
  const waiting = await prisma.post.findFirst({ where: scheduled(tomorrow), select: { id: true } });
  return { live: onSite(tomorrow), waiting: !!waiting };
}

/** `expire`: also after a quiet night, the first visitor gets the new article */
const WAITING_LIFE = { stale: 300, revalidate: 60, expire: 300 };

async function cachedPosts(
  locale: Locale,
  country: Country | undefined,
  companyIds: string[] | null,
  authorId: string | null,
  page: number,
  perPage: number,
) {
  "use cache";
  cacheTag(TAGS.posts, TAGS.companies, TAGS.media, TAGS.authors);
  const { live, waiting } = await livePosts();
  if (waiting) cacheLife(WAITING_LIFE);
  else cacheLife("max");
  const where = {
    ...live,
    translations: { some: { locale } },
    ...(country ? { country } : {}),
    ...(companyIds ? { companyId: { in: companyIds } } : {}),
    ...(authorId ? { authorId } : {}),
  };
  const total = await prisma.post.count({ where });
  const pages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(Math.max(1, page), pages);
  const rows = await prisma.post.findMany({
    where,
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    skip: (current - 1) * perPage,
    take: perPage,
    include: POST_INCLUDE,
  });
  return { items: rows.map((p) => summarizePost(p, locale)), total, page: current, pages };
}

export async function getPosts(
  locale: Locale,
  opts: { country?: string; company?: string; companySlug?: string; authorId?: string; page?: number; perPage?: number } = {},
) {
  let ids = await companyIdsForFilter(locale, opts.company);
  if (opts.companySlug) {
    const company = (await getCompanies(locale)).find((c) => c.slug === opts.companySlug);
    ids = company ? [company.id] : [];
  }
  if (ids && ids.length === 0) return { items: [] as PostSummary[], total: 0, page: 1, pages: 1 };
  return cachedPosts(locale, asCountry(opts.country), ids, opts.authorId ?? null, opts.page ?? 1, opts.perPage ?? 9);
}

type AuthorRow = {
  id: string;
  name: string;
  slug: string | null;
  photo: MediaRow;
  translations: { locale: DbLocale; name: string; bio: string }[];
};

const toPostAuthor = (u: AuthorRow, locale: Locale): PostAuthor => ({
  name: pick(u.translations, locale)?.name || u.name,
  photo: u.photo ? mediaToImage(u.photo, locale) : null,
  slug: u.slug ?? undefined,
});

async function cachedAuthor(locale: Locale, slug: string): Promise<Author | null> {
  "use cache";
  cacheTag(TAGS.authors, TAGS.posts, TAGS.media);
  const { live, waiting } = await livePosts();
  if (waiting) cacheLife(WAITING_LIFE);
  else cacheLife("max");
  // Someone who no longer writes keeps their page as long as they have articles on the site
  const row = await prisma.user.findFirst({
    where: { slug, OR: [{ role: "WRITER", active: true }, { posts: { some: live } }] },
    select: AUTHOR_SELECT,
  });
  return row ? { ...toPostAuthor(row, locale), id: row.id, slug, bio: pick(row.translations, locale)?.bio ?? "" } : null;
}

export async function getAuthor(locale: Locale, slug: string): Promise<Author | null> {
  return cachedAuthor(locale, safeDecode(slug));
}

async function cachedPostBySlug(locale: Locale, slug: string): Promise<Post | null> {
  "use cache";
  cacheTag(TAGS.posts, TAGS.companies, TAGS.media, TAGS.authors);
  const { live, waiting } = await livePosts();
  if (waiting) cacheLife(WAITING_LIFE);
  else cacheLife("max");
  const row = await prisma.post.findFirst({
    where: { ...live, translations: { some: { locale, slug } } },
    include: { ...POST_INCLUDE, ogImage: MEDIA_SELECT },
  });
  if (!row) return null;
  const t = row.translations.find((x) => x.locale === locale)!;
  const summary = summarizePost(row, locale);
  const slugs = { en: summary.slug, ar: summary.slug } as Localized;
  for (const tr of row.translations) slugs[tr.locale as Locale] = tr.slug;
  const { html, toc } = renderArticle(t.contentHtml, t.title);
  return {
    ...summary,
    updatedAt: row.updatedAt.toISOString(),
    contentHtml: html,
    toc,
    faq: faqItems(t.faq),
    seoTitle: t.seoTitle || t.title,
    seoDescription: t.seoDescription || clipText(t.excerpt, META_DESCRIPTION_MAX),
    ogImage: mediaToImage(row.ogImage ?? row.cover, locale, summary.cover),
    slugs,
  };
}

export async function getPostBySlug(locale: Locale, slug: string): Promise<Post | null> {
  return cachedPostBySlug(locale, safeDecode(slug));
}

/* -------------------------------------------------------------------------- */
/* Jobs                                                                        */
/* -------------------------------------------------------------------------- */
const JOB_INCLUDE = {
  translations: true,
  company: { select: { slug: true, name: true, country: true } },
  department: { select: { slug: true, translations: { select: { locale: true, name: true } } } },
} as const;

type JobRow = NonNullable<Awaited<ReturnType<typeof prisma.job.findFirst<{ include: typeof JOB_INCLUDE }>>>>;

function summarizeJob(j: JobRow, locale: Locale): JobSummary {
  const t = pick(j.translations, locale);
  return {
    id: j.id,
    refCode: j.refCode,
    slug: t?.slug ?? j.id,
    title: t?.title ?? "",
    city: t?.city ?? "",
    company: j.company?.slug ?? "",
    companyName: j.company?.name ?? "Brinji Holding",
    companyCountry: (j.company?.country as CountryKey | undefined) ?? undefined,
    department: j.department?.slug ?? "",
    departmentName: (j.department && pick(j.department.translations, locale)?.name) ?? "",
    summary: t?.summary ?? "",
    employmentType: j.employmentType,
    publishedAt: (j.publishedAt ?? j.createdAt).toISOString(),
    closesAt: j.closesAt?.toISOString(),
  };
}

const OPEN_JOB = { status: "PUBLISHED" as const };

async function cachedJobs(locale: Locale, q: string, city: string, department: string, skip: number, take: number | null) {
  "use cache";
  cacheTag(TAGS.jobs, TAGS.companies, TAGS.departments);
  cacheLife("max");
  const where = {
    ...OPEN_JOB,
    translations: {
      some: {
        locale,
        ...(city ? { city } : {}),
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" as const } },
                { summary: { contains: q, mode: "insensitive" as const } },
                { city: { contains: q, mode: "insensitive" as const } },
              ],
            }
          : {}),
      },
    },
    ...(department ? { department: { slug: department } } : {}),
  };
  // The free-text search also matches the reference code and company name
  const whereWithRef = q
    ? {
        OR: [
          where,
          { ...OPEN_JOB, translations: { some: { locale } }, refCode: { contains: q, mode: "insensitive" as const }, ...(department ? { department: { slug: department } } : {}) },
          { ...OPEN_JOB, translations: { some: { locale, ...(city ? { city } : {}) } }, company: { name: { contains: q, mode: "insensitive" as const } }, ...(department ? { department: { slug: department } } : {}) },
        ],
      }
    : where;
  const [total, rows] = await Promise.all([
    prisma.job.count({ where: whereWithRef }),
    prisma.job.findMany({
      where: whereWithRef,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip,
      ...(take ? { take } : {}),
      include: JOB_INCLUDE,
    }),
  ]);
  return { items: rows.map((j) => summarizeJob(j, locale)), total };
}

export async function getJobs(
  locale: Locale,
  opts: { q?: string; city?: string; department?: string; limit?: number; page?: number; perPage?: number } = {},
) {
  const q = (opts.q ?? "").trim().slice(0, 100);
  const perPage = opts.perPage ?? opts.limit ?? null;
  const page = Math.max(1, opts.page ?? 1);
  const result = await cachedJobs(locale, q, opts.city ?? "", opts.department ?? "", perPage ? (page - 1) * perPage : 0, perPage);
  const pages = perPage ? Math.max(1, Math.ceil(result.total / perPage)) : 1;
  return { ...result, page: Math.min(page, pages), pages };
}

async function cachedJobCities(locale: Locale) {
  "use cache";
  cacheTag(TAGS.jobs);
  cacheLife("max");
  const rows = await prisma.jobTranslation.findMany({
    where: { locale, job: OPEN_JOB },
    select: { city: true },
    distinct: ["city"],
  });
  return rows.map((r) => r.city).sort((a, b) => a.localeCompare(b, locale));
}

export async function getJobCities(locale: Locale): Promise<string[]> {
  return cachedJobCities(locale);
}

async function cachedJobBySlug(locale: Locale, slug: string): Promise<Job | null> {
  "use cache";
  cacheTag(TAGS.jobs, TAGS.companies, TAGS.departments);
  cacheLife("max");
  const row = await prisma.job.findFirst({
    where: { status: { in: ["PUBLISHED", "CLOSED"] }, translations: { some: { locale, slug } } },
    include: JOB_INCLUDE,
  });
  if (!row) return null;
  const t = row.translations.find((x) => x.locale === locale)!;
  const summary = summarizeJob(row, locale);
  const slugs = { en: summary.slug, ar: summary.slug } as Localized;
  for (const tr of row.translations) slugs[tr.locale as Locale] = tr.slug;
  return {
    ...summary,
    descriptionHtml: renderArticle(t.descriptionHtml, t.title).html,
    seoTitle: t.seoTitle || "",
    seoDescription: t.seoDescription || "",
    status: row.status,
    slugs,
  };
}

export async function getJobBySlug(locale: Locale, slug: string): Promise<Job | null> {
  return cachedJobBySlug(locale, safeDecode(slug));
}

/* -------------------------------------------------------------------------- */
/* Sitemap                                                                     */
/* -------------------------------------------------------------------------- */
async function cachedSitemapEntries() {
  "use cache";
  cacheTag(TAGS.posts, TAGS.jobs, TAGS.companies, TAGS.authors);
  const { live, waiting } = await livePosts();
  if (waiting) cacheLife(WAITING_LIFE);
  else cacheLife("hours");
  const [posts, jobs, companies, authors] = await Promise.all([
    prisma.post.findMany({
      where: live,
      select: { updatedAt: true, translations: { select: { locale: true, slug: true } } },
    }),
    prisma.job.findMany({
      where: OPEN_JOB,
      select: { updatedAt: true, translations: { select: { locale: true, slug: true } } },
    }),
    prisma.company.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.user.findMany({
      where: { slug: { not: null }, posts: { some: live } },
      select: { slug: true, posts: { where: live, orderBy: { updatedAt: "desc" }, take: 1, select: { updatedAt: true } } },
    }),
  ]);
  const toSlugs = (rows: { locale: string; slug: string }[]) =>
    Object.fromEntries(rows.map((r) => [r.locale, r.slug])) as Partial<Localized>;
  return {
    posts: posts.map((p) => ({ slugs: toSlugs(p.translations), updatedAt: p.updatedAt.toISOString() })),
    jobs: jobs.map((j) => ({ slugs: toSlugs(j.translations), updatedAt: j.updatedAt.toISOString() })),
    companies: companies.map((c) => ({ slug: c.slug, updatedAt: c.updatedAt.toISOString() })),
    authors: authors.map((a) => ({ slug: a.slug!, updatedAt: a.posts[0].updatedAt.toISOString() })),
  };
}

/** Addresses with an active redirect (decoded, with the language): not pages any more */
export async function getRedirectedPaths(): Promise<string[]> {
  "use cache";
  cacheTag(TAGS.redirects);
  cacheLife("hours");
  const rows = await prisma.redirect.findMany({ where: { enabled: true }, select: { source: true } });
  return rows.map((r) => r.source);
}

export async function getSitemapEntries() {
  return cachedSitemapEntries();
}

/* -------------------------------------------------------------------------- */
/* Search                                                                      */
/* -------------------------------------------------------------------------- */
async function cachedSearchPosts(locale: Locale, q: string) {
  "use cache";
  cacheTag(TAGS.posts, TAGS.media, TAGS.authors);
  const { live, waiting } = await livePosts();
  if (waiting) cacheLife(WAITING_LIFE);
  else cacheLife("hours");
  const rows = await prisma.post.findMany({
    where: {
      ...live,
      translations: {
        some: {
          locale,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } },
            { contentHtml: { contains: q, mode: "insensitive" } },
          ],
        },
      },
    },
    orderBy: { publishedAt: "desc" },
    take: 24,
    include: POST_INCLUDE,
  });
  return rows.map((p) => summarizePost(p, locale));
}

export async function searchSite(locale: Locale, query: string) {
  const q = query.trim();
  if (q.length < 2) return { posts: [] as PostSummary[], jobs: [] as JobSummary[] };
  const [posts, { items }] = await Promise.all([cachedSearchPosts(locale, q.slice(0, 100)), getJobs(locale, { q, limit: 24 })]);
  return { posts, jobs: items };
}

/* -------------------------------------------------------------------------- */
function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
