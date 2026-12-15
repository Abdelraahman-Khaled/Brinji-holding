import type { Metadata } from "next";
import { CubesHero } from "@/components/site/hero";
import { BusinessCard } from "@/components/site/business-card";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/reveal";
import { getCompanies, getPageCopy, getPageImages, getTimeline, getPageSeo } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { PageTags } from "@/components/site/page-tags";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const seo = await getPageSeo(locale, "businesses");
  return buildMetadata({
    locale,
    path: ROUTES.businesses,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    image: seo.image,
  });
}

export default async function BusinessesPage() {
  const locale = await getCurrentLocale();
  const [copy, images, timeline, companies] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getTimeline(locale),
    getCompanies(locale),
  ]);

  return (
    <>
      <PageTags page="businesses" />
      <CubesHero milestones={timeline.filter((t) => t.inHero)} image={images["businesses.heroImage"]} />
      {/* XD (design px): intro 845 wide, 164px below the nav · cards 554×555, 126 / 125 apart, on the content edge, 138px below the intro · 292px before the footer */}
      <main id="content" className="py-20 lg:pt-d-164 lg:pb-d-292">
        <div className="container-site">
          <h1 className="sr-only">{copy.businesses.heroTitle}</h1>
          <Reveal>
            <p className="mx-auto max-w-3xl text-center text-14 leading-relaxed md:text-18 lg:max-w-d-845 lg:leading-d-22">{copy.businesses.intro}</p>
          </Reveal>
          <RevealGroup className="mx-auto mt-16 grid max-w-[77.5rem] gap-10 md:grid-cols-2 lg:mx-0 lg:mt-d-138 lg:max-w-none lg:grid-cols-[repeat(2,calc(var(--u)*554))] lg:gap-x-d-126 lg:gap-y-d-125">
            {companies.map((company) => (
              <RevealItem key={company.slug} className="h-full">
                <BusinessCard company={company} />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </main>
    </>
  );
}
