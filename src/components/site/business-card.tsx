import { getTranslations } from "next-intl/server";
import type { Company } from "@/lib/data";
import { cn } from "@/lib/utils";
import { CompanyLink } from "./company-link";
import { Img, resolveImage } from "./img";

/** Logo box inside each XD card (design px from the card corner): exact size and position per company. */
const LOGO_ART: Record<string, { x: number; y: number; w: number }> = {
  sawab: { x: 39, y: 132, w: 477 },
  "b2b-syria": { x: 117, y: 89, w: 294 },
  "top-brands": { x: 94, y: 58, w: 366 },
  b2d: { x: 72, y: 61, w: 384 },
  b2m: { x: 58, y: 74, w: 417 },
  "b2b-turkiye": { x: 117, y: 74, w: 294 },
  "b2b-uae": { x: 130, y: 74, w: 294 },
  "b2b-pharma": { x: 102, y: 68, w: 350 },
};

export async function BusinessCard({ company }: { company: Company }) {
  const t = await getTranslations("common");
  const art = LOGO_ART[company.slug];
  // companies added later: natural size (capped to the card), centred in the logo area
  const logoWidth = art?.w ?? Math.min(resolveImage(company.logo).width, 476);
  // XD card 554×555 (design px): logo area 290px from 35 · headline 18 bold, baseline 350 · description 14/21 ·
  // "Know more" end-aligned on a full-width 1px rule 57px above the bottom
  return (
    <article
      id={company.slug}
      className="group relative flex h-full flex-col bg-white p-8 shadow-[3px_3px_3px_rgb(0_0_0/0.16)] transition-shadow duration-300 hover:shadow-[0_12px_32px_rgb(0_0_0/0.14)] lg:min-h-d-555 lg:ps-d-39 lg:pe-d-40 lg:pt-d-35 lg:pb-d-57"
    >
      <div className="flex h-44 items-center justify-center lg:relative lg:h-d-290 lg:shrink-0">
        <Img
          src={company.logo}
          alt={company.name}
          sizes="(min-width: 1024px) 480px, 70vw"
          className={cn(
            "max-h-full w-auto max-w-[85%] object-contain transition-transform duration-500 group-hover:scale-105 lg:h-auto lg:max-h-none lg:w-(--lw) lg:max-w-none",
            // XD position inside the card (the logo area starts 39px in and 35px down)
            art && "lg:absolute lg:start-(--lx) lg:top-(--ly)",
          )}
          style={{
            ["--lw" as string]: `calc(var(--u) * ${logoWidth})`,
            ...(art ? { ["--lx" as string]: `calc(var(--u) * ${art.x - 39})`, ["--ly" as string]: `calc(var(--u) * ${art.y - 35})` } : {}),
          }}
        />
      </div>
      <h2 className="mt-8 text-18 font-bold text-gray-text lg:mt-d-8 lg:leading-d-24">
        <CompanyLink website={company.website} className="after:absolute after:inset-0">
          {company.headline}
        </CompanyLink>
      </h2>
      <p className="mt-3 text-14 leading-relaxed lg:mt-d-6 lg:line-clamp-4 lg:leading-d-21">{company.description}</p>
      {company.website ? (
        <span className="mt-auto block border-b border-primary pt-6 pb-1 text-end text-21 italic text-primary lg:pt-0 lg:pb-d-3 lg:leading-d-21">
          {t("visitWebsite")}
        </span>
      ) : null}
    </article>
  );
}
