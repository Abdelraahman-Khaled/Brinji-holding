import type { Metadata } from "next";
import { CubesHero } from "@/components/site/hero";
import { IntroBlock } from "@/components/site/intro-block";
import { ValuesBand } from "@/components/site/values-band";
import { BusinessesBand } from "@/components/site/businesses-band";
import { CompaniesShowcase } from "@/components/site/companies-showcase";
import { NewsCard } from "@/components/site/news-card";
import { RevealGroup, RevealItem } from "@/components/site/reveal";
import { getCompanies, getCompaniesCarousel, getPageCopy, getPageImages, getPosts, getTimeline, getPageSeo } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { PageTags } from "@/components/site/page-tags";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const seo = await getPageSeo(locale, "home");
  return buildMetadata({
    locale,
    path: ROUTES.home,
    title: seo.title,
    absoluteTitle: true,
    description: seo.description,
    keywords: seo.keywords,
    image: seo.image,
  });
}

export default async function HomePage() {
  const locale = await getCurrentLocale();
  const [copy, images, timeline, companies, carousel, news] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getTimeline(locale),
    getCompanies(locale),
    getCompaniesCarousel(locale),
    getPosts(locale, { perPage: 3 }),
  ]);

  return (
    <>
      <PageTags page="home" />
      <CubesHero milestones={timeline.filter((t) => t.inHero)} image={images["home.heroImage"]} />
      <main id="content">
        <IntroBlock copy={copy.home.intro} />
        <ValuesBand copy={copy.home.values} />
        <BusinessesBand title={copy.home.businessesTitle} body={copy.home.businessesBody} index={copy.home.businessesIndex} companies={companies} image={images["home.businessesImage"]} sunrise={images["home.businessesSunriseImage"]} />
        <CompaniesShowcase title={copy.home.companiesTitle} companies={carousel.companies} intervalMs={carousel.intervalMs} />

        {/* XD: gray band 1054px · title baseline 132px down on a 3px teal rule · three cards 42 apart (aligned to the page's content column) */}
        {news.items.length ? (
          <section className="bg-gray-light py-20 lg:pt-d-78 lg:pb-d-105" aria-labelledby="latest-news">
            <div className="container-site">
              <h2 id="latest-news" className="border-b-2 border-teal-dark pb-1 text-40 text-teal-dark lg:border-b-3 lg:pb-d-7 lg:text-68 lg:leading-d-68">
                {copy.home.newsTitle}
              </h2>
              <RevealGroup className="mt-6 grid gap-8 sm:grid-cols-2 lg:mt-d-28 lg:grid-cols-3 lg:gap-d-42">
                {news.items.map((post) => (
                  <RevealItem key={post.id} className="h-full">
                    <NewsCard post={post} locale={locale} />
                  </RevealItem>
                ))}
              </RevealGroup>
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}
