import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { JobSummary } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { ROUTES } from "@/lib/site";

export async function JobCard({ job, locale }: { job: JobSummary; locale: Locale }) {
  const t = await getTranslations("common");
  const countries = await getTranslations("countries");
  // XD: "B2B | Aleppo, Syria"
  const place = job.companyCountry ? `${job.city}, ${countries(job.companyCountry)}` : job.city;
  // XD card 882×161 (design px): 35px sides · ref/date baseline 44 · title baseline 99 · company/city baseline 90 at the end ·
  // 2px rule at 128, 746 long · "Apply" baseline 134, 12px after the rule
  return (
    <article className="group relative bg-white px-5 pt-4 pb-3 shadow-[3px_3px_3px_rgb(0_0_0/0.16)] transition-shadow hover:shadow-[0_10px_28px_rgb(0_0_0/0.14)] md:px-6 lg:h-d-161 lg:p-0">
      <p className="text-[0.75rem] text-gray-text lg:absolute lg:start-d-35 lg:top-d-30 lg:text-13 lg:leading-d-21">
        <span dir="ltr">{job.refCode}</span> | <time dateTime={job.publishedAt}>{formatDate(locale, job.publishedAt, "full")}</time>
      </p>
      <div className="mt-1 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 lg:mt-0 lg:block">
        <h3 className="text-25 leading-tight md:text-34 lg:absolute lg:start-d-35 lg:top-d-64 lg:text-44 lg:leading-d-44">
          {/* prefetch: the job page is generated in the background before the click, so it opens at once */}
          <Link href={`${ROUTES.careers}/${job.slug}`} prefetch className="after:absolute after:inset-0">
            {job.title}
          </Link>
        </h3>
        <p className="pb-1 text-[0.75rem] text-gray-text lg:absolute lg:end-d-34 lg:top-d-76 lg:pb-0 lg:text-17 lg:leading-d-17">
          {job.companyName} | {place}
        </p>
      </div>
      {/* the rule fills the row up to "Apply" (12 design px apart), so the two never overlap at any card width */}
      <div className="mt-2 flex items-center gap-3 lg:absolute lg:start-d-35 lg:end-d-34 lg:top-d-119 lg:mt-0 lg:h-d-19 lg:gap-d-12">
        <span aria-hidden className="h-px flex-1 bg-primary transition-colors group-hover:bg-teal-dark lg:h-d-2 lg:translate-y-[calc(var(--u)*1)]" />
        {/* Its own link, above the card's full-size link: opens the job straight at the application form */}
        <Link
          href={`${ROUTES.careers}/${job.slug}#apply`}
          aria-label={`${t("apply")}: ${job.title}`}
          className="relative z-10 shrink-0 text-14 font-bold text-primary underline-offset-4 hover:text-teal-dark hover:underline lg:text-19 lg:leading-d-19"
        >
          {t("apply")}
        </Link>
      </div>
    </article>
  );
}
