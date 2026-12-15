import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/site/hero";
import { NewsCard } from "@/components/site/news-card";
import { JobCard } from "@/components/site/job-card";
import type { Locale } from "@/i18n/routing";
import { getPageCopy, getPageImages, searchSite } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { param } from "@/lib/params";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

/**
 * Fixed SEO (not edited in the dashboard): search results are kept out of Google. They only repeat
 * news and jobs that have their own pages, every query makes a new URL, and the query text is shown on
 * the page, so indexing them would add duplicates and could put spam text on the site's name.
 */
const SEARCH_SEO = {
  title: { en: "Search", ar: "بحث" },
  description: {
    en: "Search news and open positions across BRINJI Holding and its companies.",
    ar: "ابحث في الأخبار والوظائف الشاغرة لدى برنجي القابضة وشركاتها.",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  return buildMetadata({
    locale,
    path: ROUTES.search,
    title: SEARCH_SEO.title[locale],
    description: SEARCH_SEO.description[locale],
    noIndex: true,
  });
}

type SP = PageProps<"/[locale]/search">["searchParams"];

async function SearchBox({ locale, searchParams }: { locale: Locale; searchParams: SP }) {
  const q = param(await searchParams, "q", 100) ?? "";
  const t = await getTranslations("search");
  return (
    <Form action={`/${locale}${ROUTES.search}`} role="search" className="mx-auto flex h-12 max-w-[34.5rem] border-2 border-teal-dark">
      <label htmlFor="site-q" className="sr-only">
        {t("placeholder")}
      </label>
      <input
        id="site-q"
        name="q"
        type="search"
        defaultValue={q}
        placeholder={t("placeholder")}
        autoFocus={!q}
        className="min-w-0 flex-1 bg-white px-4 text-18 text-teal-dark placeholder:text-gray-text focus:outline-none"
      />
      <button type="submit" aria-label={t("submit")} className="flex w-12 items-center justify-center bg-teal-dark text-white hover:bg-primary">
        <Search className="size-6" strokeWidth={1.5} />
      </button>
    </Form>
  );
}

async function SearchResults({ locale, searchParams }: { locale: Locale; searchParams: SP }) {
  const q = param(await searchParams, "q", 100) ?? "";
  const t = await getTranslations("search");
  if (!q) return <p className="mt-10 text-center text-18">{t("hint")}</p>;

  const { posts, jobs } = await searchSite(locale, q);
  const count = posts.length + jobs.length;

  return (
    <div className="mt-12">
      <p className="text-center text-18 text-teal-dark" role="status">
        {t("results", { count, query: q })}
      </p>
      {jobs.length > 0 ? (
        <section className="mx-auto mt-14 max-w-[42rem]" aria-labelledby="search-jobs">
          <h2 id="search-jobs" className="text-34">{t("jobs")}</h2>
          <div className="mt-6 flex flex-col gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}
      {posts.length > 0 ? (
        <section className="mt-16" aria-labelledby="search-news">
          <h2 id="search-news" className="text-34">{t("news")}</h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <NewsCard key={post.id} post={post} locale={locale} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default async function SearchPage({ searchParams }: PageProps<"/[locale]/search">) {
  const locale = await getCurrentLocale();
  const [copy, images] = await Promise.all([getPageCopy(locale), getPageImages(locale)]);
  return (
    <>
      <PageHero image={images["search.heroImage"]} title={copy.search.heroTitle} />
      <main id="content" className="container-site py-20 lg:py-28">
        <Suspense fallback={<div className="mx-auto h-12 max-w-[34.5rem] border-2 border-teal-dark" />}>
          <SearchBox locale={locale} searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<div className="h-64" aria-busy="true" />}>
          <SearchResults locale={locale} searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
