import { locale as rootLocale } from "next/root-params";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/routing";

/** Current locale from the `[locale]` root segment (Server Components only). */
export async function getCurrentLocale(): Promise<Locale> {
  const value = await rootLocale();
  if (!isLocale(value)) notFound();
  return value;
}
