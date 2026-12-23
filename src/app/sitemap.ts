import type { MetadataRoute } from "next";
import { locales, routing, type Locale } from "@/i18n/routing";
import { legalPages } from "@/content/pages";
import { getRedirectedPaths, getSiteUrl, getSitemapEntries } from "@/lib/data";
import { languageAlternates, localeUrl } from "@/lib/seo";
import { matchRedirect } from "@/lib/redirect-path";
import { ROUTES } from "@/lib/site";
import type { Localized } from "@/content/types";

type Entry = MetadataRoute.Sitemap[number];

/** One <url> per locale, each listing every language version (hreflang), without the redirected addresses. */
function makeEntries(base: string, redirected: ReadonlyMap<string, true>) {
  return (paths: Localized, opts: Omit<Entry, "url" | "alternates"> = {}): Entry[] => {
    const shown = locales.filter((l) => !matchRedirect(`/${l}${paths[l]}`, redirected));
    const urls = new Set(shown.map((l) => localeUrl(l, paths[l], base)));
    const languages = Object.fromEntries(Object.entries(languageAlternates(paths, base).languages).filter(([, url]) => urls.has(url)));
    return shown.map((locale) => ({ url: localeUrl(locale, paths[locale], base), alternates: { languages }, ...opts }));
  };
}

const same = (path: string): Localized => ({ en: path, ar: path });

/** Fills a missing locale slug with the default locale's one */
function complete(slugs: Partial<Localized>): Localized | null {
  const fallback = slugs[routing.defaultLocale] ?? Object.values(slugs)[0];
  if (!fallback) return null;
  return Object.fromEntries(locales.map((l: Locale) => [l, slugs[l] ?? fallback])) as Localized;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ posts, jobs, authors }, base, redirected] = await Promise.all([getSitemapEntries(), getSiteUrl(), getRedirectedPaths()]); // request-time (reads the database)
  const entries = makeEntries(base, new Map(redirected.map((path) => [path, true])));

  const staticPages: Entry[] = [
    ...entries(same(ROUTES.home), { changeFrequency: "weekly", priority: 1 }),
    ...entries(same(ROUTES.holding), { changeFrequency: "monthly", priority: 0.8 }),
    ...entries(same(ROUTES.businesses), { changeFrequency: "monthly", priority: 0.8 }),
    ...entries(same(ROUTES.partners), { changeFrequency: "monthly", priority: 0.7 }),
    ...entries(same(ROUTES.news), { changeFrequency: "daily", priority: 0.8 }),
    ...entries(same(ROUTES.careers), { changeFrequency: "daily", priority: 0.8 }),
    ...entries(same(ROUTES.contact), { changeFrequency: "yearly", priority: 0.6 }),
    ...(Object.keys(legalPages) as (keyof typeof legalPages)[]).flatMap((p) =>
      entries(same(`/legal/${p}`), { changeFrequency: "yearly", priority: 0.2 }),
    ),
  ];

  const postPages = posts.flatMap((p) => {
    const slugs = complete(p.slugs);
    if (!slugs) return [];
    const paths = Object.fromEntries(locales.map((l) => [l, `${ROUTES.news}/${slugs[l]}`])) as Localized;
    return entries(paths, { lastModified: p.updatedAt, changeFrequency: "monthly", priority: 0.6 });
  });

  const jobPages = jobs.flatMap((j) => {
    const slugs = complete(j.slugs);
    if (!slugs) return [];
    const paths = Object.fromEntries(locales.map((l) => [l, `${ROUTES.careers}/${slugs[l]}`])) as Localized;
    return entries(paths, { lastModified: j.updatedAt, changeFrequency: "weekly", priority: 0.7 });
  });

  const authorPages = authors.flatMap((a) =>
    entries(same(`${ROUTES.authors}/${a.slug}`), { lastModified: a.updatedAt, changeFrequency: "monthly", priority: 0.4 }),
  );

  return [...staticPages, ...postPages, ...jobPages, ...authorPages];
}
