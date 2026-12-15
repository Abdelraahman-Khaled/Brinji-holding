import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, Building2, CalendarClock, Clock, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/site/hero";
import { Reveal } from "@/components/site/reveal";
import { ApplyForm } from "@/components/site/apply-form";
import { Link } from "@/i18n/navigation";
import { locales, type Locale } from "@/i18n/routing";
import { getJobBySlug, getPageCopy, getPageImages, getSiteUrl } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getCurrentLocale } from "@/lib/locale";
import { buildMetadata, localeUrl } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

const COUNTRY_CODES = { syria: "SY", turkiye: "TR", uae: "AE" } as const;

function jobPaths(slugs: Record<Locale, string>) {
  return Object.fromEntries(locales.map((l) => [l, `${ROUTES.careers}/${slugs[l]}`])) as Record<Locale, string>;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/careers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const [job, images] = await Promise.all([getJobBySlug(locale, slug), getPageImages(locale)]);
  if (!job) return {};
  return buildMetadata({
    locale,
    path: jobPaths(job.slugs),
    title: job.seoTitle || `${job.title} · ${job.companyName} · ${job.city}`,
    description: job.seoDescription || job.summary,
    image: images["careers.heroImage"],
    noIndex: job.status !== "PUBLISHED",
  });
}

export default async function JobPage({ params }: PageProps<"/[locale]/careers/[slug]">) {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const job = await getJobBySlug(locale, slug);
  if (!job) notFound();
  const [copy, images, t, common] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getTranslations("careers"),
    getTranslations("common"),
  ]);

  // Request-time check (pages render per request, so "now" is accurate)
  const isClosed = job.status !== "PUBLISHED" || (!!job.closesAt && new Date(job.closesAt) < new Date());

  const meta = [
    { icon: Building2, label: t("company"), value: job.companyName },
    { icon: MapPin, label: t("location"), value: job.city },
    job.departmentName ? { icon: Briefcase, label: t("department"), value: job.departmentName } : null,
    { icon: Clock, label: t("type"), value: t(`employmentTypes.${job.employmentType}` as "employmentTypes.FULL_TIME") },
    job.closesAt ? { icon: CalendarClock, label: t("closesOn"), value: `${t("closesOn")} ${formatDate(locale, job.closesAt)}` } : null,
  ].filter(Boolean) as { icon: typeof Building2; label: string; value: string }[];

  const siteUrl = await getSiteUrl();
  const jobPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.descriptionHtml,
    identifier: { "@type": "PropertyValue", name: job.companyName, value: job.refCode },
    datePosted: job.publishedAt,
    ...(job.closesAt ? { validThrough: job.closesAt } : {}),
    employmentType: job.employmentType,
    hiringOrganization: {
      "@type": "Organization",
      name: job.companyName,
      sameAs: `${siteUrl}/${locale}`,
      logo: `${siteUrl}/images/brand/brinji-logo.webp`,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.city,
        ...(job.companyCountry ? { addressCountry: COUNTRY_CODES[job.companyCountry] } : {}),
      },
    },
    url: localeUrl(locale, jobPaths(job.slugs)[locale], siteUrl),
  };

  return (
    <>
      <PageHero image={images["careers.heroImage"]} title={copy.careers.heroTitle} as="p" />
      <main id="content" className="py-16 lg:py-24">
        <article className="container-site max-w-[52rem]">
          <Link href={ROUTES.careers} className="inline-flex min-h-6 items-center gap-2 text-14 text-primary hover:underline">
            <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
            {common("backToCareers")}
          </Link>
          <Reveal>
            <p className="mt-10 text-[0.8125rem] text-gray-text">
              {t("ref")} <span dir="ltr">{job.refCode}</span> | {t("postedOn")}{" "}
              <time dateTime={job.publishedAt}>{formatDate(locale, job.publishedAt, "full")}</time>
            </p>
            <h1 className="mt-3 text-40 lg:text-54">{job.title}</h1>
            <p className="mt-4 text-18 text-teal-dark">{job.summary}</p>
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-y border-primary/40 py-4">
              {meta.map((m) => (
                <div key={m.label} className="flex items-center gap-2 text-14">
                  <m.icon className="size-4 text-primary" aria-hidden />
                  <dt className="sr-only">{m.label}</dt>
                  <dd className="text-teal-dark">{m.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <div className="prose-brand mt-10" dangerouslySetInnerHTML={{ __html: job.descriptionHtml }} />

          <div className="mt-14 scroll-mt-28" id="apply">
            {isClosed ? (
              <p className="border-s-4 border-primary bg-gray-light p-6 text-18 text-teal-dark" role="status">
                {t("closed")}
              </p>
            ) : (
              <ApplyForm jobId={job.id} />
            )}
          </div>
        </article>
      </main>
      {!isClosed ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jobPostingJsonLd).replace(/</g, "\\u003c") }}
        />
      ) : null}
    </>
  );
}
