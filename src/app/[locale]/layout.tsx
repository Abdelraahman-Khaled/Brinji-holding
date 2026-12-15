import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { DirectionProvider } from "@/components/ui/direction";
import { BackToTop } from "@/components/site/back-to-top";
import { Footer } from "@/components/site/footer";
import { MotionProvider } from "@/components/site/motion-provider";
import { SiteTags } from "@/components/site/site-tags";
import { getDirection, locales } from "@/i18n/routing";
import { getSettings } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";
import { OG, shareImage } from "@/content/og";
import { almarai, redaction } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getCurrentLocale();
  const t = await getTranslations("meta");
  const settings = await getSettings();
  const ogImage = settings.ogImage[locale];
  const og = ogImage ? shareImage(ogImage) : OG.default;
  return {
    metadataBase: new URL(settings.siteUrl),
    title: { default: settings.seoTitle[locale], template: `%s | ${t("siteName")}` },
    description: settings.seoDescription[locale],
    applicationName: t("siteName"),
    openGraph: {
      siteName: t("siteName"),
      images: [{ url: og.src, width: og.width, height: og.height }],
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#083733",
};

async function OrganizationJsonLd() {
  const locale = await getCurrentLocale();
  const [settings, meta] = await Promise.all([getSettings(), getTranslations("meta")]);
  const sameAs = Object.values(settings.socials).filter(Boolean);
  const json = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: meta("siteName"),
    url: `${settings.siteUrl}/${locale}`,
    logo: `${settings.siteUrl}/images/brand/brinji-logo.webp`,
    foundingDate: "1998",
    telephone: settings.phone,
    ...(settings.email ? { email: settings.email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    areaServed: ["SY", "TR", "AE"],
  };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />
  );
}

/** Dashboard → SEO & Tracking: HeaderMetaTag and BodyMetaTag for the page language */
async function TrackingTags({ slot }: { slot: "header" | "body" }) {
  const locale = await getCurrentLocale();
  const settings = await getSettings();
  const html = slot === "header" ? settings.headerTags[locale] : settings.bodyTags[locale];
  return <SiteTags html={html} name={`${slot}-tag`} />;
}

/** Shown only while the request-time content streams in */
function ShellFallback() {
  return <div aria-hidden className="min-h-[34rem] bg-teal-dark lg:h-[clamp(30rem,calc(100svh-var(--u)*143),66vw)] lg:min-h-0" />;
}

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getCurrentLocale();
  const dir = getDirection(locale);
  const t = await getTranslations("nav");

  return (
    <html
      lang={locale}
      dir={dir}
      data-scroll-behavior="smooth"
      className={cn(redaction.variable, locale === "ar" && almarai.variable)}
      suppressHydrationWarning
    >
      <body className="site-scale flex min-h-dvh flex-col">
        <Suspense fallback={null}>
          <TrackingTags slot="header" />
          <TrackingTags slot="body" />
        </Suspense>
        <NextIntlClientProvider>
          <DirectionProvider dir={dir}>
            <MotionProvider>
              <a
                href="#content"
                className="sr-only z-50 bg-primary px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
              >
                {t("skip")}
              </a>
              {/* Pages read the database at request time, so everything below streams. */}
              <Suspense fallback={<ShellFallback />}>
                <div className="flex flex-1 flex-col">{children}</div>
                <Footer />
                <OrganizationJsonLd />
              </Suspense>
              <BackToTop />
            </MotionProvider>
          </DirectionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
