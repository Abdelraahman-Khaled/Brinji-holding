import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { Office } from "@/lib/data";
import { TitleOnLine } from "./title-on-line";
import { Reveal } from "./reveal";

/**
 * One office on the Contact page. Desktop follows the XD (design px):
 * - country name 60px bold on a 10px rule (3px above the baseline);
 * - map 609×333 on the content edge, 83px (first office) or 43px below the rule;
 * - details 150px to its right, 22px on 27px lines in #797979 with bold labels; the phone block
 *   starts 192–199px below the map top (the artboard is not uniform).
 */
export async function OfficeBlock({
  office,
  locale,
  gap = 0,
  mapGap = 43,
  phoneTop = 197,
}: {
  office: Office;
  locale: Locale;
  gap?: number;
  mapGap?: number;
  phoneTop?: number;
}) {
  const t = await getTranslations("contact");
  const q = encodeURIComponent(office.mapQuery);
  const embed = `https://www.google.com/maps?q=${q}&hl=${locale}&z=14&output=embed`;
  // Turkish casing keeps the dotted İ: "TÜRKİYE" (XD)
  const title = office.name.toLocaleUpperCase(office.country === "turkiye" && locale === "en" ? "tr" : locale);

  return (
    <section
      aria-labelledby={`office-${office.country}`}
      className="pt-16 first:pt-0 lg:pt-(--gap)"
      style={{
        ["--gap" as string]: `calc(var(--u) * ${gap})`,
        ["--map-gap" as string]: `calc(var(--u) * ${mapGap})`,
        ["--phone-top" as string]: `calc(var(--u) * ${phoneTop})`,
      }}
    >
      <TitleOnLine id={`office-${office.country}`} barOffset={3} className="text-40 lg:text-60">
        {title}
      </TitleOnLine>
      <Reveal className="container-site mt-8 grid gap-8 md:grid-cols-[minmax(0,35rem)_1fr] md:gap-16 lg:mt-(--map-gap) lg:grid-cols-[calc(var(--u)*609)_1fr] lg:gap-d-150">
        <div className="relative aspect-[609/333] overflow-hidden bg-gray-light">
          <iframe
            title={t("mapTitle", { country: office.name })}
            src={embed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full border-0 grayscale-[35%]"
          />
        </div>
        <dl className="flex flex-col gap-8 self-center text-14 text-gray-mid md:text-18 lg:relative lg:block lg:self-stretch lg:text-22 lg:leading-d-27">
          <div>
            <dt className="font-bold">{t("address")}:</dt>
            <dd className="mt-1 max-w-sm whitespace-pre-line leading-relaxed lg:mt-0 lg:max-w-d-471 lg:leading-d-27">{office.address}</dd>
          </div>
          <div className="lg:absolute lg:inset-x-0 lg:top-(--phone-top)">
            <dt className="font-bold">{t("phone")}:</dt>
            <dd className="mt-1 lg:mt-0">
              <a href={`tel:${office.phone.replace(/\s/g, "")}`} dir="ltr" className="hover:text-primary">
                {office.phone}
              </a>
            </dd>
          </div>
        </dl>
      </Reveal>
    </section>
  );
}
