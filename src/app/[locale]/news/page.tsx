import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { HERO_ART, HERO_TITLE, PageHero } from "@/components/site/hero";
import { FilterBar } from "@/components/site/filter-bar";
import { NewsCard } from "@/components/site/news-card";
import { Pagination } from "@/components/site/pagination";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/reveal";
import type { Locale } from "@/i18n/routing";
import { COUNTRY_KEYS, getCompanyFilters, getPageCopy, getPageImages, getPosts, getPageSeo } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { PageTags } from "@/components/site/page-tags";
import { pageParam, param } from "@/lib/params";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const seo = await getPageSeo(locale, "news");
  return buildMetadata({
    locale,
    path: ROUTES.news,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    image: seo.image,
  });
}

type SP = PageProps<"/[locale]/news">["searchParams"];

/* The fallback is the unfiltered view built from cached data, so it is part of the static page and the
   prefetch: the section shows at once, and a filtered URL swaps in its own results while the page streams. */
async function NewsResultsFor({ locale, searchParams }: { locale: Locale; searchParams: SP }) {
  return <NewsResults locale={locale} sp={await searchParams} />;
}

async function NewsResults({ locale, sp }: { locale: Locale; sp: Awaited<SP> }) {
  const current = { country: param(sp, "country", 20), company: param(sp, "company", 40) };
  const [result, companyFilters, countriesT, common] = await Promise.all([
    getPosts(locale, { ...current, page: pageParam(sp), perPage: 9 }),
    getCompanyFilters(locale),
    getTranslations("countries"),
    getTranslations("common"),
  ]);

  return (
    <>
      <FilterBar
        basePath={ROUTES.news}
        current={current}
        countries={COUNTRY_KEYS.map((c) => ({ value: c, label: countriesT(c) }))}
        companies={companyFilters}
      />
      {result.items.length ? (
        <RevealGroup
          key={`${current.country}-${current.company}-${result.page}`}
          className="mx-auto mt-16 grid max-w-[76rem] gap-8 sm:grid-cols-2 lg:mt-d-198 lg:max-w-none lg:grid-cols-3 lg:gap-x-d-42 lg:gap-y-d-46"
        >
          {result.items.map((post) => (
            <RevealItem key={post.id} className="h-full">
              <NewsCard post={post} locale={locale} />
            </RevealItem>
          ))}
        </RevealGroup>
      ) : (
        <p className="py-20 text-center text-18">{common(current.country || current.company ? "noResults" : "noNews")}</p>
      )}
      <Pagination basePath={ROUTES.news} page={result.page} pages={result.pages} query={current} />
    </>
  );
}

export default async function NewsPage({ searchParams }: PageProps<"/[locale]/news">) {
  const locale = await getCurrentLocale();
  const [copy, images] = await Promise.all([getPageCopy(locale), getPageImages(locale)]);

  return (
    <>
      <PageTags page="news" />
      <PageHero image={images["news.heroImage"]} title={copy.news.heroTitle} layout={HERO_TITLE.news} art={HERO_ART.news} />
      {/* XD (design px): intro 605 wide, 146px below the nav · filter 100 below · three cards per row in the content column, 42 / 46 apart, 198 below the filter · 198 before the footer */}
      <main id="content" className="container-site py-20 lg:pt-d-146 lg:pb-d-198">
        <Reveal>
          <p className="mx-auto mb-14 max-w-2xl text-center text-14 leading-relaxed text-gray-mid md:text-18 lg:mb-d-100 lg:max-w-d-605 lg:text-25 lg:leading-d-30">{copy.news.intro}</p>
        </Reveal>
        <Suspense fallback={<NewsResults locale={locale} sp={{}} />}>
          <NewsResultsFor locale={locale} searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
