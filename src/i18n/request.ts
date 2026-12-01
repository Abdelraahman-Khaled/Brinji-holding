import { getRequestConfig } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { isLocale, routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  // Prefer the `[locale]` root param (keeps pages statically renderable with Cache Components).
  // Root params are not available in Server Actions / Route Handlers, so fall back to the
  // locale next-intl resolved for the request.
  let candidate: string | undefined;
  try {
    candidate = await rootLocale();
  } catch {
    candidate = undefined;
  }
  if (!candidate) candidate = await requestLocale;

  const locale = isLocale(candidate) ? candidate : routing.defaultLocale;

  return {
    locale,
    timeZone: "Asia/Damascus",
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
