import type { Metadata } from "next";
import { HERO_ART, HERO_TITLE, PageHero } from "@/components/site/hero";
import { IntroBlock } from "@/components/site/intro-block";
import { ValuesBand } from "@/components/site/values-band";
import { Timeline } from "@/components/site/timeline";
import { Img } from "@/components/site/img";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/reveal";
import { getPageCopy, getPageImages, getTimeline } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";
import { OG } from "@/content/og";
import { ROUTES } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const copy = await getPageCopy(locale);
  return buildMetadata({
    locale,
    path: ROUTES.holding,
    title: copy.holding.heroTitle,
    description: copy.holding.seoDescription,
    image: OG.holding,
  });
}


export default async function HoldingPage() {
  const locale = await getCurrentLocale();
  const [copy, images, timeline] = await Promise.all([getPageCopy(locale), getPageImages(locale), getTimeline(locale)]);
  const gallery = [images["holding.gallery1"], images["holding.gallery2"], images["holding.gallery3"]];

  return (
    <>
      <PageHero image={images["holding.heroImage"]} title={copy.holding.heroTitle} layout={HERO_TITLE.holding} art={HERO_ART.holding} />
      <main id="content">
        <IntroBlock copy={copy.shared.intro} variant="holding" />

        {/* XD (design px): structure paragraph 25px on 45px lines, 1335 wide · warehouse image 2070 wide from x=-75, 73px below, sitting on the values band · gallery: three 497×331 photos, 46 apart, 140px inside a 611px band */}
        <section className="container-site pb-10 lg:pb-0">
          <Reveal>
            <p
              className="mx-auto max-w-[83rem] text-center text-14 leading-[1.9] md:text-18 lg:max-w-d-1335 lg:text-25 lg:leading-d-45 [&_strong]:font-normal"
              dangerouslySetInnerHTML={{ __html: copy.holding.structure }}
            />
          </Reveal>
        </section>

        <Reveal y={40} className="relative overflow-hidden lg:mt-d-73">
          <Img
            src={images["holding.warehouseImage"]}
            alt=""
            sizes="100vw"
            className="block h-auto w-full lg:ms-[-3.90625vw] lg:w-[107.8125vw] lg:max-w-none"
          />
        </Reveal>

        <ValuesBand copy={copy.shared.values} />
        <Timeline items={timeline} title={copy.holding.timelineTitle} />

        <section className="bg-gray-light py-16 lg:h-d-611 lg:py-d-140">
          <RevealGroup className="container-site grid gap-6 sm:grid-cols-3 lg:w-d-1583 lg:max-w-none lg:grid-cols-[repeat(3,calc(var(--u)*497))] lg:gap-d-46 lg:px-0">
            {gallery.map((image, i) => (
              <RevealItem key={i} className="relative aspect-[497/331] overflow-hidden">
                <Img src={image} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover transition-transform duration-700 hover:scale-105" />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      </main>
    </>
  );
}
