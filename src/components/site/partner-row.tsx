import { getTranslations } from "next-intl/server";
import type { Partner } from "@/lib/data";
import { Img, resolveImage } from "./img";

export async function PartnerRow({ partner }: { partner: Partner }) {
  const t = await getTranslations("common");
  const logo = resolveImage(partner.logo);
  // XD row 297px (design px): logo centred in a 450×254 box at the bottom · description 599 wide, 41 after it ·
  // "Visit website" end-aligned 8px above the 2px #797979 rule
  return (
    <article className="grid items-center gap-6 border-b border-gray-text/70 py-8 md:grid-cols-[minmax(0,19rem)_1fr] md:gap-12 lg:relative lg:h-d-297 lg:grid-cols-[calc(var(--u)*450)_calc(var(--u)*599)] lg:gap-d-41 lg:border-b-2 lg:border-gray-mid lg:pt-d-43 lg:pb-0">
      <div className="flex h-28 items-center md:h-32 lg:h-d-254 lg:justify-center">
        <Img
          src={partner.logo}
          alt={partner.name}
          sizes="450px"
          className="max-h-full w-auto max-w-[17rem] object-contain lg:w-(--lw) lg:max-w-d-450"
          style={{ ["--lw" as string]: `calc(var(--u) * ${logo.width})` }}
        />
      </div>
      {/* XD: the description starts 102px below the logo box top */}
      <div className="flex flex-col lg:mt-d-102 lg:self-start">
        <h2 className="sr-only">{partner.name}</h2>
        <p className="max-w-xl text-16 leading-relaxed lg:max-w-none lg:text-16 lg:leading-d-26">{partner.description}</p>
        <a
          href={partner.website}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-6 items-center gap-1 self-end text-14 font-bold text-gray-text transition-colors hover:text-primary lg:absolute lg:end-0 lg:bottom-d-8 lg:mt-0 lg:text-20 lg:leading-d-28"
        >
          {t("visitWebsite")}
          <span className="sr-only">({partner.name})</span>
        </a>
      </div>
    </article>
  );
}
