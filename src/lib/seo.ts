import type { Metadata } from "next";
import { locales, localeTags, routing, type Locale } from "@/i18n/routing";
import type { Localized, SiteImage } from "@/content/types";
import { images, type ImageName } from "@/content/images.generated";
import { OG, shareImage } from "@/content/og";
import { SITE_URL } from "./site";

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
  noIndex?: boolean;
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

/** Absolute URL for a locale + path. */
export function localeUrl(locale: Locale, path: string) {
  return `${SITE_URL}/${locale}${encodePath(path)}`;
}

/** hreflang map for <link rel="alternate"> and sitemap entries. */
export function languageAlternates(path: string | Localized) {
  const paths: Localized = typeof path === "string" ? { en: path, ar: path } : path;
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeTags[l].hreflang] = localeUrl(l, paths[l]);
  languages["x-default"] = localeUrl(routing.defaultLocale, paths[routing.defaultLocale]);
  return { paths, languages };
}

/** Share image: the page's own, else the branded default; always a JPEG/PNG URL (see shareImage). */
function resolveImage(image?: ImageName | SiteImage | null): SiteImage {
  if (!image) return OG.default;
  return shareImage(typeof image === "string" ? images[image] : image);
}

export function buildMetadata({
  locale,
  path,
  title,
  absoluteTitle,
  description,
  image,
  type = "website",
  publishedTime,
  noIndex,
}: BuildMetadataInput): Metadata {
  const { paths, languages } = languageAlternates(path);
  const canonical = localeUrl(locale, paths[locale]);
  const og = resolveImage(image);

  return {
    ...(title ? { title: absoluteTitle ? { absolute: title } : title } : {}),
    description,
    alternates: { canonical, languages },
    openGraph: {
      type,
      url: canonical,
      title: title,
      description,
      locale: localeTags[locale].og,
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeTags[l].og),
      images: [{ url: og.src, width: og.width, height: og.height, alt: og.alt ?? title }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [og.src] },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
