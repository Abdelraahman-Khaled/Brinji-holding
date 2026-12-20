import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { HERO_ART, HERO_TITLE, PageHero } from "@/components/site/hero";
import { FilterBar } from "@/components/site/filter-bar";
import { PartnerRow } from "@/components/site/partner-row";
import { ContactForm } from "@/components/site/contact-form";
import { Reveal } from "@/components/site/reveal";
import type { Locale } from "@/i18n/routing";
import { COUNTRY_KEYS, getCompanyFilters, getPageCopy, getPageImages, getPartners, getPageSeo } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { PageTags } from "@/components/site/page-tags";
import { param } from "@/lib/params";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const seo = await getPageSeo(locale, "partners");
  return buildMetadata({
    locale,
    path: ROUTES.partners,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    image: seo.image,
  });
}

type SP = PageProps<"/[locale]/partners">["searchParams"];

/* The fallback is the unfiltered view built from cached data, so it is part of the static page and the
   prefetch: the section shows at once, and a filtered URL swaps in its own results while the page streams. */
async function PartnerListFor({ locale, searchParams }: { locale: Locale; searchParams: SP }) {
  return <PartnerList locale={locale} sp={await searchParams} />;
}

async function PartnerList({ locale, sp }: { locale: Locale; sp: Awaited<SP> }) {
  const current = { country: param(sp, "country", 20), company: param(sp, "company", 40) };
  const [partners, companyFilters, countriesT, common] = await Promise.all([
    getPartners(locale, current),
    getCompanyFilters(locale),
    getTranslations("countries"),
    getTranslations("common"),
  ]);

  return (
    <>
      <FilterBar
        basePath={ROUTES.partners}
        current={current}
        countries={COUNTRY_KEYS.map((c) => ({ value: c, label: countriesT(c) }))}
        companies={companyFilters}
      />
      <div className="mx-auto mt-14 max-w-[83.5rem] lg:mx-0 lg:mt-d-33 lg:max-w-d-1336">
        {partners.length ? (
          partners.map((p) => <PartnerRow key={p.slug} partner={p} />)
        ) : (
          <p className="py-16 text-center text-18">{common("noResults")}</p>
        )}
      </div>
    </>
  );
}

export default async function PartnersPage({ searchParams }: PageProps<"/[locale]/partners">) {
  const locale = await getCurrentLocale();
  const [copy, images] = await Promise.all([getPageCopy(locale), getPageImages(locale)]);

  return (
    <>
      <PageTags page="partners" />
      <PageHero image={images["partners.heroImage"]} title={copy.partners.heroTitle} layout={HERO_TITLE.partners} art={HERO_ART.partners} body={copy.partners.heroBody} />
      <main id="content">
        {/* XD (design px): intro 845 wide, 229px below the nav · filter 82px below · rows 33px below the filter · form band 248px after the last row */}
        <section className="container-site py-20 lg:pt-d-229 lg:pb-d-248">
          <Reveal>
            <p className="mx-auto mb-14 max-w-3xl text-center text-14 leading-relaxed md:text-18 lg:mb-d-82 lg:max-w-d-845 lg:leading-d-22">{copy.partners.intro}</p>
          </Reveal>
          <Suspense fallback={<PartnerList locale={locale} sp={{}} />}>
            <PartnerListFor locale={locale} searchParams={searchParams} />
          </Suspense>
        </section>
        <ContactForm defaultTopic="partnership" page="partners" />
      </main>
    </>
  );
}
