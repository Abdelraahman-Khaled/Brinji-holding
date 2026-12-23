import "server-only";
import { SEO_PAGES } from "@/content/page-seo";
import { locales } from "@/i18n/routing";
import { prisma } from "@/lib/prisma";
import { onSite } from "@/lib/publish-date";
import { ROUTES } from "@/lib/site";

/** A page that is on the site right now */
export interface SitePage {
  /** With the language, decoded: "/ar/news/…" */
  path: string;
  title: string;
  kind: "Page" | "Article" | "Job" | "Author";
}

/** Every public page in both languages, for the pickers on Dashboard → Redirects */
export async function listSitePages(): Promise<SitePage[]> {
  const [posts, jobs, authors] = await Promise.all([
    prisma.postTranslation.findMany({
      where: { post: onSite() },
      orderBy: { post: { publishedAt: "desc" } },
      select: { locale: true, slug: true, title: true },
    }),
    prisma.jobTranslation.findMany({
      where: { job: { status: { in: ["PUBLISHED", "CLOSED"] } } },
      orderBy: { job: { publishedAt: "desc" } },
      select: { locale: true, slug: true, title: true },
    }),
    prisma.user.findMany({
      where: { slug: { not: null }, OR: [{ role: "WRITER", active: true }, { posts: { some: onSite() } }] },
      select: { slug: true, name: true, translations: { select: { locale: true, name: true } } },
    }),
  ]);
  return [
    ...SEO_PAGES.flatMap((p) => locales.map((l): SitePage => ({ path: `/${l}${p.path}`, title: p.title, kind: "Page" }))),
    ...posts.map((p): SitePage => ({ path: `/${p.locale}${ROUTES.news}/${p.slug}`, title: p.title, kind: "Article" })),
    ...jobs.map((j): SitePage => ({ path: `/${j.locale}${ROUTES.careers}/${j.slug}`, title: j.title, kind: "Job" })),
    ...authors.flatMap((a) =>
      locales.map((l): SitePage => ({
        path: `/${l}${ROUTES.authors}/${a.slug}`,
        title: a.translations.find((t) => t.locale === l)?.name || a.name,
        kind: "Author",
      })),
    ),
  ];
}
