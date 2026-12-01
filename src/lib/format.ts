import type { Locale } from "@/i18n/routing";

const intlLocale: Record<Locale, string> = {
  en: "en-GB",
  // Arabic month names with Latin digits, consistent with the figures used across the design
  ar: "ar-SY-u-nu-latn",
};

export function formatDate(locale: Locale, iso: string, style: "long" | "full" = "long") {
  // XD job cards use the US order in English: "Friday, November 13, 2026"
  const tag = style === "full" && locale === "en" ? "en-US" : intlLocale[locale];
  return new Intl.DateTimeFormat(tag, {
    weekday: style === "full" ? "long" : undefined,
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
