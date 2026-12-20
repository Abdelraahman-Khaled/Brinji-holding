import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { HERO_ART, HERO_TITLE, PageHero } from "@/components/site/hero";
import { JobSearch } from "@/components/site/job-search";
import { JobCard } from "@/components/site/job-card";
import { TitleOnLine } from "@/components/site/title-on-line";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/reveal";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getDepartments, getJobCities, getJobs, getPageCopy, getPageImages, getPageSeo } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { PageTags } from "@/components/site/page-tags";
import { pageParam, param } from "@/lib/params";
import { Pagination } from "@/components/site/pagination";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

const INITIAL_JOBS = 3;
const PER_PAGE = 10;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const seo = await getPageSeo(locale, "careers");
  return buildMetadata({
    locale,
    path: ROUTES.careers,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    image: seo.image,
  });
}

type SP = PageProps<"/[locale]/careers">["searchParams"];
type Query = Awaited<SP>;

/* The fallback is the unfiltered view built from cached data, so it is part of the static page and the
   prefetch: the section shows at once, and a filtered URL swaps in its own results while the page streams. */

async function SearchForm({ locale, sp }: { locale: Locale; sp: Query }) {
  const [cities, departments] = await Promise.all([getJobCities(locale), getDepartments(locale)]);
  return (
    <JobSearch
      locale={locale}
      cities={cities}
      departments={departments}
      current={{ q: param(sp, "q"), city: param(sp, "city"), department: param(sp, "department") }}
    />
  );
}

async function SearchFormFor({ locale, searchParams }: { locale: Locale; searchParams: SP }) {
  return <SearchForm locale={locale} sp={await searchParams} />;
}

async function JobList({ locale, sp }: { locale: Locale; sp: Query }) {
  const filters = { q: param(sp, "q"), city: param(sp, "city"), department: param(sp, "department") };
  const filtered = Boolean(filters.q || filters.city || filters.department);
  const showAll = filtered || param(sp, "all") === "1";
  const [{ items, total, page, pages }, t, common] = await Promise.all([
    getJobs(locale, showAll ? { ...filters, page: pageParam(sp), perPage: PER_PAGE } : { limit: INITIAL_JOBS }),
    getTranslations("careers"),
    getTranslations("common"),
  ]);

  return (
    <>
      {items.length ? (
        <RevealGroup key={JSON.stringify(filters) + page} className="flex flex-col gap-6 lg:gap-d-43">
          {items.map((job) => (
            <RevealItem key={job.id}>
              <JobCard job={job} locale={locale} />
            </RevealItem>
          ))}
        </RevealGroup>
      ) : (
        <p className="py-10 text-center text-18">{t(filtered ? "noJobs" : "noOpenJobs")}</p>
      )}
      {!showAll && total > items.length ? (
        <div className="mt-12 flex justify-center lg:mt-d-80">
          <Link
            href={{ pathname: ROUTES.careers, query: { all: "1" } }}
            scroll={false}
            className="bg-primary px-8 py-2.5 text-18 font-bold uppercase tracking-wide text-white transition-colors hover:bg-teal-dark lg:flex lg:h-d-66 lg:w-d-412 lg:items-center lg:justify-center lg:p-0 lg:text-30 lg:leading-d-30 lg:tracking-normal"
          >
            {common("viewMoreJobs")}
          </Link>
        </div>
      ) : null}
      {showAll ? (
        <Pagination basePath={ROUTES.careers} page={page} pages={pages} query={{ ...filters, all: filtered ? undefined : "1" }} />
      ) : null}
    </>
  );
}

async function JobListFor({ locale, searchParams }: { locale: Locale; searchParams: SP }) {
  return <JobList locale={locale} sp={await searchParams} />;
}

export default async function CareersPage({ searchParams }: PageProps<"/[locale]/careers">) {
  const locale = await getCurrentLocale();
  const [copy, images, t, departments] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getTranslations("careers"),
    getDepartments(locale),
  ]);

  return (
    <>
      <PageTags page="careers" />
      <PageHero image={images["careers.heroImage"]} title={copy.careers.heroTitle} layout={HERO_TITLE.careers} art={HERO_ART.careers} />
      <main id="content">
        {/* XD (design px): form 180px below the nav · heading 185 below the form · Latest Jobs rule at 2168 · cards 138 into the band, 43 apart · button 80 below, 78 above the band end · departments 127 below the band, 183 above the footer */}
        <section className="container-site pt-20 lg:pt-d-180">
          <Suspense fallback={<SearchForm locale={locale} sp={{}} />}>
            <SearchFormFor locale={locale} searchParams={searchParams} />
          </Suspense>
        </section>

        <section className="container-site py-20 text-center lg:pt-d-185 lg:pb-0">
          <Reveal>
            <h2 className="text-40 lg:text-60 lg:leading-d-66">{copy.careers.title}</h2>
            <p className="mx-auto mt-8 max-w-3xl text-14 leading-relaxed text-gray-mid md:text-18 lg:mt-d-62 lg:max-w-d-989 lg:text-25 lg:leading-d-31">{copy.careers.body}</p>
          </Reveal>
        </section>

        <section id="jobs" aria-labelledby="latest-jobs" className="scroll-mt-28 lg:mt-d-222">
          <TitleOnLine id="latest-jobs" className="text-54 lg:text-118">
            {t("latestJobs")}
          </TitleOnLine>
          <div className="bg-gray-light py-14 lg:mt-[calc(var(--u)*-2)] lg:pt-d-138 lg:pb-d-78">
            <div className="container-site max-w-[42rem] lg:w-d-882 lg:max-w-none lg:px-0">
              <Suspense fallback={<JobList locale={locale} sp={{}} />}>
                <JobListFor locale={locale} searchParams={searchParams} />
              </Suspense>
            </div>
          </div>
        </section>

        <section className="container-site py-20 lg:pt-d-127 lg:pb-d-183" aria-labelledby="departments">
          <h2 id="departments" className="text-center text-40 font-normal lg:ps-d-24 lg:text-60 lg:leading-d-66">
            {t("departments")}
          </h2>
          <RevealGroup className="mx-auto mt-12 grid max-w-[50rem] grid-flow-row gap-x-10 gap-y-6 sm:grid-cols-2 lg:mt-d-42 lg:w-d-1042 lg:max-w-none lg:grid-flow-col lg:grid-cols-[calc(var(--u)*401)_calc(var(--u)*417)_1fr] lg:grid-rows-5 lg:gap-0">
            {departments.map((d) => (
              <RevealItem key={d.slug}>
                <Link
                  href={{ pathname: ROUTES.careers, query: { department: d.slug } }}
                  className="inline-block py-1 text-[0.8125rem] text-gray-mid transition-colors hover:text-primary lg:block lg:py-0 lg:text-16 lg:leading-d-57"
                >
                  {d.name}
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      </main>
    </>
  );
}
