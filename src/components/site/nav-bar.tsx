"use client";

import { Menu } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { getDirection, type Locale } from "@/i18n/routing";
import type { SiteImage } from "@/content/types";
import { NAV_ITEMS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Img } from "./img";

function useIsActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

/** White navigation bar under the hero; sticks to the top while scrolling. */
export function NavBar({ logo }: { logo: SiteImage }) {
  const t = useTranslations("nav");
  const meta = useTranslations("meta");
  const locale = useLocale() as Locale;
  const isActive = useIsActive();
  const [open, setOpen] = useState(false);
  const side = getDirection(locale) === "rtl" ? "right" : "left";

  return (
    <nav
      aria-label={t("primary")}
      className="sticky top-0 z-40 bg-white shadow-[0_3px_6px_rgb(0_0_0/0.08)] lg:shadow-[3px_3px_3px_rgb(0_0_0/0.16)]"
    >
      {/* Desktop */}
      {/* XD: 143px white bar, link baselines 82px from its top */}
      <div className="container-site hidden h-24 items-center justify-between lg:flex lg:h-d-143 lg:items-start lg:pt-d-62">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative py-2 text-[1.0625rem] font-bold text-teal-dark transition-colors hover:text-primary lg:py-0 lg:text-20 lg:leading-d-28",
                "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-center after:scale-x-0 after:bg-teal-dark after:transition-transform after:duration-300 hover:after:scale-x-100",
                active && "after:scale-x-100",
              )}
            >
              {t(item.key)}
            </Link>
          );
        })}
      </div>

      {/* Mobile */}
      <div className="container-site flex h-16 items-center justify-between lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            className="inline-flex items-center gap-2 font-bold text-teal-dark"
            aria-label={t("menu")}
          >
            <Menu className="size-6" strokeWidth={1.75} />
            <span>{t("menu")}</span>
          </SheetTrigger>
          <SheetContent side={side} className="bg-teal-dark text-white" dir={getDirection(locale)}>
            <SheetTitle className="sr-only">{t("menu")}</SheetTitle>
            <div className="px-6 pt-10">
              <Img src={logo} alt={meta("siteName")} className="h-auto max-h-28 w-40 object-contain object-left rtl:object-right" sizes="160px" />
            </div>
            <ul className="mt-6 flex flex-col px-6">
              {NAV_ITEMS.map((item) => (
                <li key={item.key} className="border-b border-white/10">
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "block py-4 text-20 font-bold transition-colors hover:text-primary",
                      isActive(item.href) && "text-primary",
                    )}
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </SheetContent>
        </Sheet>
        <Link href="/" aria-label="Brinji Holding" className="block">
          <Img src={logo} alt={meta("siteName")} className="h-9 w-auto max-w-40 object-contain" sizes="112px" loading="eager" />
        </Link>
      </div>
    </nav>
  );
}
