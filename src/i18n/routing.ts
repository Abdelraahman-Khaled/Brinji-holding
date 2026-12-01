import { defineRouting } from "next-intl/routing";

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
});

export const rtlLocales: readonly Locale[] = ["ar"];

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return rtlLocales.includes(locale) ? "rtl" : "ltr";
}

/** Locale → BCP 47 tag used in <html lang>, hreflang and OpenGraph */
export const localeTags: Record<Locale, { hreflang: string; og: string; label: string }> = {
  en: { hreflang: "en", og: "en_US", label: "English" },
  ar: { hreflang: "ar", og: "ar_AR", label: "العربية" },
};
