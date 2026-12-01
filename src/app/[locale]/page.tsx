import type { Metadata } from "next";
import { CubesHero } from "@/components/site/hero";
import { IntroBlock } from "@/components/site/intro-block";
import { ValuesBand } from "@/components/site/values-band";
import { BusinessesBand } from "@/components/site/businesses-band";
import { CompaniesShowcase } from "@/components/site/companies-showcase";
import { NewsCard } from "@/components/site/news-card";
import { RevealGroup, RevealItem } from "@/components/site/reveal";
import { getCompanies, getPageCopy, getPageImages, getPosts, getTimeline } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const copy = await getPageCopy(locale);
  return buildMetadata({
    locale,
    path: ROUTES.home,
    title: copy.home.seoTitle,
    absoluteTitle: true,
    description: copy.home.seoDescription,
  });
}

export default async function HomePage() {
  const locale = await getCurrentLocale();
  const [copy, images, timeline, companies, news] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getTimeline(locale),
    getCompanies(locale),
    getPosts(locale, { perPage: 3 }),
  ]);

  return (
    <>
      <CubesHero milestones={timeline.filter((t) => t.inHero)} image={images["home.heroImage"]} />
      <main id="content">
        <IntroBlock copy={copy.shared.intro} />
        <ValuesBand copy={copy.shared.values} />
        <BusinessesBand title={copy.home.businessesTitle} body={copy.home.businessesBody} index={copy.home.businessesIndex} companies={companies} image={images["home.businessesImage"]} />
        <CompaniesShowcase title={copy.home.companiesTitle} companies={companies} />

        {/* XD: gray band 1054px · 1458px-wide block starting at x=223 · title baseline 132px down on a 3px teal rule · cards 458 wide, 42 apart */}
        <section className="bg-gray-light py-20 lg:pt-d-78 lg:pb-d-105" aria-labelledby="latest-news">
          <div className="container-site lg:ms-d-223 lg:w-d-1458 lg:max-w-none lg:px-0 rtl:lg:ms-auto rtl:lg:me-d-239">
            <h2 id="latest-news" className="border-b-2 border-teal-dark pb-1 text-40 text-teal-dark lg:border-b-3 lg:pb-d-7 lg:text-68 lg:leading-d-68">
              {copy.home.newsTitle}
            </h2>
            <RevealGroup className="mt-6 grid gap-8 sm:grid-cols-2 lg:mt-d-28 lg:grid-cols-[repeat(3,calc(var(--u)*458))] lg:gap-d-42">
              {news.items.map((post) => (
                <RevealItem key={post.id} className="h-full">
                  <NewsCard post={post} locale={locale} />
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </section>
      </main>
    </>
  );
}
