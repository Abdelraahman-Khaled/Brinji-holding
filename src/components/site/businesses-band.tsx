import Image from "next/image";
import { Fragment } from "react";
import { Link } from "@/i18n/navigation";
import type { Company } from "@/lib/data";
import { ROUTES } from "@/lib/site";
import type { SiteImage } from "@/content/types";
import { Img } from "./img";
import { Reveal } from "./reveal";
import { BandSunrise } from "./band-sunrise";
import { images } from "@/content/images.generated";

/**
 * Short wordmarks used inside the index, exported from the XD as vectors. Sizes are XD px at the
 * 20px text size; `drop` is how far the mark hangs below the baseline. Expressed in em so the marks
 * stay in proportion with the text at every size.
 */
const MARKS: Record<string, { file: string; w: number; h: number; drop: number }> = {
  sawab: { file: "sawab", w: 110.95, h: 31.33, drop: 9 },
  b2b: { file: "b2b", w: 55.92, h: 29, drop: 0.5 },
  "top-brands": { file: "top-brands", w: 78.29, h: 46.98, drop: 17 },
  "b2b-pharma": { file: "b2b-pharma", w: 73.31, h: 42.47, drop: 15.5 },
  b2d: { file: "b2d", w: 80.7, h: 34.61, drop: 3.6 },
  b2m: { file: "b2m", w: 72.02, h: 26, drop: 2 },
};
const markFor = (slug: string) => MARKS[slug] ?? (slug.startsWith("b2b-") && slug !== "b2b-pharma" ? MARKS.b2b : undefined);
const em = (px: number) => `${px / 20}em`;

/** Index copy: `{company-slug}` tokens become that company's wordmark linked to its page; line breaks are kept. */
function BusinessesIndex({ text, companies }: { text: string; companies: Company[] }) {
  const bySlug = new Map(companies.map((c) => [c.slug, c]));
  return text.split(/\{([a-z0-9-]+)\}/).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const company = bySlug.get(part);
    if (!company) return null;
    const mark = markFor(part);
    const style = mark
      ? { width: em(mark.w), height: em(mark.h), verticalAlign: em(-mark.drop) }
      : { height: em(30), width: "auto", verticalAlign: em(-1) };
    return (
      <Link key={i} href={`${ROUTES.businesses}/${company.slug}`} aria-label={company.name} className="group ms-[0.15em] me-[0.2em] inline-block align-baseline">
        {mark ? (
          <Image
            src={`/images/companies/marks/${mark.file}.svg`}
            alt={company.name}
            width={Math.round(mark.w)}
            height={Math.round(mark.h)}
            style={style}
            className="inline-block transition-transform duration-300 group-hover:scale-110"
          />
        ) : (
          <Img src={company.logo} alt={company.name} sizes="120px" style={style} className="inline-block" />
        )}
      </Link>
    );
  });
}

/** Dark "Our Businesses" band with the corridor image and the inline company index. */
export function BusinessesBand({
  title,
  body,
  index,
  companies,
  image,
}: {
  title: string;
  body: string;
  index: string;
  companies: Company[];
  image: SiteImage;
}) {
  // XD band 1128px (design px): the photo slice (1920×1129, already cropped to the band) fills it ·
  // title baseline 664 · text 775 wide, 50 below · index 1187 wide on 50px lines, 46 below
  return (
    <section className="relative isolate overflow-hidden bg-black text-white lg:h-[58.75vw]">
      <div aria-hidden className="relative h-[clamp(16rem,33vw,40rem)] lg:absolute lg:inset-0 lg:-z-10 lg:h-auto">
        {/* night photo → sunrise as the band scrolls into view */}
        <BandSunrise night={image} sunrise={images["sections/businesses-sunrise"]} className="absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black to-transparent lg:hidden" />
      </div>

      <div className="container-site relative -mt-10 pb-20 text-center lg:mt-0 lg:pt-[31.04vw] lg:pb-0">
        <Reveal>
          <h2 className="text-54 lg:pe-d-38 lg:text-85 lg:leading-d-85">{title}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-14 leading-relaxed text-white md:text-18 lg:mt-d-50 lg:max-w-d-775 lg:text-20 lg:leading-d-24">{body}</p>
        </Reveal>

        <Reveal delay={0.15}>
          <p className="mx-auto mt-10 max-w-5xl whitespace-pre-line text-14 leading-[2.4] text-white md:text-18 lg:mt-d-46 lg:max-w-d-1187 lg:text-20 lg:leading-d-50">
            <BusinessesIndex text={index} companies={companies} />
          </p>
        </Reveal>
      </div>
    </section>
  );
}
