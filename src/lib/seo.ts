import type { Metadata } from "next";
import { locales, localeTags, routing, type Locale } from "@/i18n/routing";
import type { Localized, SiteImage } from "@/content/types";
import { images, type ImageName } from "@/content/images.generated";
import { OG, shareImage } from "@/content/og";
import { getSettings } from "./data";

interface BuildMetadataInput {
  locale: Locale;
  /** Path without the locale prefix, per locale (e.g. { en: "/news/a", ar: "/news/ب" }) or one shared path */
  path: string | Localized;
  title?: string;
  /** use the title as-is, without the "| Brinji Holding" template (home page) */
  absoluteTitle?: boolean;
  description: string;
  image?: ImageName | SiteImage | null;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** Article author, for <meta name="author"> */
  author?: string;
  noIndex?: boolean;
  keywords?: string[];
}

function encodePath(path: string) {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(decodeURIComponentSafe(segment)))
    .join("/");
}

function decodeURIComponentSafe(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Absolute URL for a locale + path. `base` is the site address (getSiteUrl()). */
export function localeUrl(locale: Locale, path: string, base: string) {
  return `${base}/${locale}${encodePath(path)}`;
}

/** hreflang map for <link rel="alternate"> and sitemap entries. */
export function languageAlternates(path: string | Localized, base: string) {
  const paths: Localized = typeof path === "string" ? { en: path, ar: path } : path;
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeTags[l].hreflang] = localeUrl(l, paths[l], base);
  languages["x-default"] = localeUrl(routing.defaultLocale, paths[routing.defaultLocale], base);
  return { paths, languages };
}

/** Tab icons for the root layouts. The version makes browsers fetch a newly chosen icon. */
export async function siteIcons(): Promise<Metadata["icons"]> {
  const { version } = (await getSettings()).favicon;
  const icon = (size: number) => ({ url: `/site-icon/${size}.png?v=${version}`, type: "image/png", sizes: `${size}x${size}` });
  return { icon: [icon(48), icon(192)], apple: [icon(180)] };
}

/** Share image: the page's own, else the site-wide Default OG Image, else the branded default; always a JPEG/PNG URL (see shareImage). */
function resolveImage(image: ImageName | SiteImage | null | undefined, siteDefault: SiteImage | null): SiteImage {
  if (!image) return siteDefault ? shareImage(siteDefault) : OG.default;
  return shareImage(typeof image === "string" ? images[image] : image);
}

export async function buildMetadata({
  locale,
  path,
  title,
  absoluteTitle,
  description,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  author,
  noIndex,
  keywords,
}: BuildMetadataInput): Promise<Metadata> {
  const settings = await getSettings();
  const base = settings.siteUrl;
  const { paths, languages } = languageAlternates(path, base);
  const canonical = localeUrl(locale, paths[locale], base);
  const og = resolveImage(image, settings.ogImage[locale]);

  return {
    ...(title ? { title: absoluteTitle ? { absolute: title } : title } : {}),
    description,
    ...(author ? { authors: [{ name: author }] } : {}),
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical, languages },
    openGraph: {
      type,
      url: canonical,
      title: title,
      description,
      locale: localeTags[locale].og,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeTags[l].og),
      images: [{ url: og.src, width: og.width, height: og.height, alt: og.alt ?? title }],
      ...(publishedTime ? { publishedTime, modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [og.src] },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
