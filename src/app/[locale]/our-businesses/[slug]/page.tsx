import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/site/hero";
import { Img } from "@/components/site/img";
import { NewsCard } from "@/components/site/news-card";
import { JobCard } from "@/components/site/job-card";
import { Reveal } from "@/components/site/reveal";
import { Link } from "@/i18n/navigation";
import { getCompany, getJobs, getPageCopy, getPageImages, getPosts } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[locale]/our-businesses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const company = await getCompany(locale, slug);
  if (!company) return {};
  return buildMetadata({
    locale,
    path: `${ROUTES.businesses}/${company.slug}`,
    title: `${company.name}: ${company.headline}`,
    description: company.description,
    image: company.logo,
  });
}

export default async function CompanyPage({ params }: PageProps<"/[locale]/our-businesses/[slug]">) {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const company = await getCompany(locale, slug);
  if (!company) notFound();

  const [copy, images, t, news, jobs] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getTranslations("common"),
    getPosts(locale, { companySlug: company.slug, perPage: 3 }),
    getJobs(locale),
  ]);
  const careers = await getTranslations("careers");
  const companyJobs = jobs.items.filter((j) => j.company === company.slug);

  return (
    <>
      <PageHero image={images["holding.heroImage"]} title={copy.businesses.heroTitle} as="p" />
      <main id="content" className="py-16 lg:py-24">
        <div className="container-site">
          <Link href={ROUTES.businesses} className="inline-flex min-h-6 items-center gap-2 text-14 text-primary hover:underline">
            <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
            {t("backToBusinesses")}
          </Link>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-20">
            <Reveal className="flex aspect-square items-center justify-center bg-white p-10 shadow-[0_3px_6px_rgb(0_0_0/0.16)]">
              <Img src={company.logo} alt={company.name} priority sizes="(min-width: 1024px) 400px, 80vw" className="h-auto max-h-full w-full object-contain" />
            </Reveal>
            <Reveal delay={0.1}>
              <p className="flex items-center gap-2 text-14 text-gray-text">
                <MapPin className="size-4 text-primary" aria-hidden />
                {company.location} · {company.activity}
              </p>
              <h1 className="mt-4 text-40 lg:text-54">{company.headline}</h1>
              <p className="mt-6 max-w-2xl text-18 leading-relaxed">{company.description}</p>
              {company.website ? (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-2 bg-primary px-8 py-3 text-18 font-bold text-white transition-colors hover:bg-teal-dark"
                >
                  {t("visitWebsite")}
                  <ArrowUpRight className="size-5 rtl:-scale-x-100" aria-hidden />
                </a>
              ) : null}
            </Reveal>
          </div>
        </div>

        {companyJobs.length > 0 ? (
          <section className="mt-20 bg-gray-light py-16" aria-labelledby="company-jobs">
            <div className="container-site max-w-[55rem]">
              <h2 id="company-jobs" className="text-34 lg:text-40">{careers("latestJobs")}</h2>
              <div className="mt-8 flex flex-col gap-6">
                {companyJobs.map((job) => (
                  <JobCard key={job.id} job={job} locale={locale} />
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {news.items.length > 0 ? (
          <section className="container-site mt-20" aria-labelledby="company-news">
            <h2 id="company-news" className="border-b-2 border-teal-dark pb-1 text-34 lg:text-40">
              {t("relatedNews")}
            </h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {news.items.map((post) => (
                <NewsCard key={post.id} post={post} locale={locale} />
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}
