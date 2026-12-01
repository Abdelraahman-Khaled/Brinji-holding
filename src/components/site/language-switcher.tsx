"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { localeTags, locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * Switches to the other language. Detail pages have different slugs per language, so the
 * target is read from the page's own hreflang <link> (single source of truth with SEO),
 * falling back to the same path under the other locale.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("utility");
  const pathname = usePathname();
  const target = locales.find((l) => l !== locale) ?? "en";
  const fallback = `/${target}${pathname === "/" ? "" : pathname}`;

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    const alternate = document.querySelector<HTMLLinkElement>(
      `link[rel="alternate"][hreflang="${localeTags[target].hreflang}"]`,
    );
    if (alternate?.href) {
      event.preventDefault();
      const url = new URL(alternate.href);
      window.location.assign(url.pathname + window.location.search);
    }
  }

  return (
    <a
      href={fallback}
      hrefLang={localeTags[target].hreflang}
      lang={localeTags[target].hreflang}
      onClick={handleClick}
      aria-label={t("languageLabel")}
      title={t("languageLabel")}
      className={cn("-m-2.5 inline-flex items-center gap-2 p-2.5 transition-colors hover:text-primary", className)}
    >
      <Globe className="size-5" strokeWidth={1.5} />
      <span className="sr-only">{t("language")}</span>
    </a>
  );
}
