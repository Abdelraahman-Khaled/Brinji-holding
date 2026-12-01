import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NAV_ITEMS } from "@/lib/site";
import { getPageCopy } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { Img } from "./img";
import { Star } from "./star";

export async function Footer() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  const copy = await getPageCopy(await getCurrentLocale());
  const year = 2026;

  return (
    <footer className="relative isolate overflow-hidden bg-teal-dark text-white">
      <div aria-hidden className="absolute inset-0 -z-10">
        {/* Mockup: "Brinji" letters start ~95px down and run off the bottom ("HOLDING" stays hidden) */}
        <Img
          src="brand/brinji-watermark"
          alt=""
          sizes="100vw"
          className="absolute inset-x-0 top-[4.5vw] h-auto w-full max-w-none opacity-[0.07] mix-blend-screen"
        />
        <div className="absolute inset-0 bg-linear-to-t from-teal-darker/70 to-transparent" />
      </div>

      {/* XD footer 562px (design px): nav baseline 82 · tagline 417 wide, baseline 215 · countries baseline 257 ·
          star 82px at 150px outside the content edge, top 427 · copyright and legal baselines 475 / 479 */}
      <div className="container-site py-14 lg:pt-d-62 lg:pb-d-53">
        <nav aria-label={nav("primary")}>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:flex lg:justify-between">
            {NAV_ITEMS.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="inline-block py-2 text-14 font-bold transition-colors hover:text-primary lg:py-0 lg:text-20 lg:leading-d-28">
                  {nav(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-14 flex flex-col gap-6 lg:mt-d-88 lg:flex-row lg:items-start lg:justify-between lg:gap-0">
          <p className="max-w-xl text-34 font-bold leading-tight lg:max-w-d-417 lg:text-40 lg:leading-d-50">{copy.footer.tagline}</p>
          <p className="text-20 lg:mt-d-55 lg:text-30 lg:leading-d-30">{copy.footer.presence}</p>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-8 lg:mt-d-149 lg:ms-[max(calc(var(--u)*-150),calc((100%-100vw)/2+1rem))] lg:flex-row lg:items-start lg:justify-between lg:gap-0 lg:border-0 lg:pt-0">
          <div className="flex items-center gap-4 lg:items-start lg:gap-d-26">
            <Star className="size-12 lg:size-d-82" />
            <p className="text-14 text-primary lg:mt-d-31 lg:text-21 lg:leading-d-21">{t("copyright", { year })}</p>
          </div>
          <ul className="flex flex-wrap items-center gap-x-2 gap-y-2 text-14 lg:mt-d-35 lg:text-21 lg:leading-d-21">
            <li>
              <Link href="/legal/cookies" className="inline-block py-1.5 hover:text-primary lg:py-0">{t("cookies")}</Link>
            </li>
            <li aria-hidden>|</li>
            <li>
              <Link href="/legal/privacy" className="inline-block py-1.5 hover:text-primary lg:py-0">{t("privacy")}</Link>
            </li>
            <li aria-hidden>|</li>
            <li>
              <Link href="/legal/terms" className="inline-block py-1.5 hover:text-primary lg:py-0">{t("terms")}</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
