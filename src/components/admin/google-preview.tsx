"use client";

import { Search } from "lucide-react";
import { useWatch, useFormContext } from "react-hook-form";
import { clipText, META_DESCRIPTION_MAX } from "@/lib/meta-limits";
import { cn } from "@/lib/utils";
import { LOCALE_META, type AdminLocale } from "./fields";

const SITE_NAME = { en: "Brinji Holding", ar: "برنجي القابضة" } as const;

/** Site details shown in every preview: public address and tab icon */
export interface PreviewSite {
  siteUrl: string;
  icon: string;
}

function Mark({ n }: { n: number }) {
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-teal-dark text-[0.625rem] leading-none font-bold text-white" style={{ fontFamily: "system-ui, sans-serif" }}>
      {n}
    </span>
  );
}

/** How a page looks as a Google result, with numbers matching the legend below it */
export function GooglePreview({
  locale,
  site,
  path,
  title,
  description,
  withSiteName = true,
  legend,
}: {
  locale: AdminLocale;
  site: PreviewSite;
  /** Path after the language, e.g. "/news/my-article" */
  path: string;
  title: string;
  description: string;
  /** Adds "| Brinji Holding", as the site does on every page but Home */
  withSiteName?: boolean;
  /** Where each part comes from */
  legend?: { title: string; description: string; address: string };
}) {
  const host = site.siteUrl.replace(/^https?:\/\//, "");
  const dir = LOCALE_META[locale].dir;
  const fullTitle = withSiteName ? `${title} | ${SITE_NAME[locale]}` : title;
  return (
    <div className="min-w-0">
      <p className="mb-1.5 flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wider text-gray-text uppercase">
        <Search className="size-3" aria-hidden /> Google preview · {LOCALE_META[locale].label}
      </p>
      <div dir={dir} className="border border-black/5 bg-white p-4" style={{ fontFamily: "Arial, sans-serif" }}>
        <div className="flex items-center gap-2.5">
          {legend ? <Mark n={1} /> : null}
          <span className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/10 bg-[#f1f3f4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.icon} alt="" className="size-[1.125rem] object-contain" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[0.8125rem] leading-tight text-[#202124]">{SITE_NAME[locale]}</span>
            <span className="flex items-center gap-1.5">
              <bdi dir="ltr" className="block truncate text-[0.75rem] text-[#4d5156]">
                {host} › {locale}
                {path.replaceAll("/", " › ")}
              </bdi>
              {legend ? <Mark n={2} /> : null}
            </span>
          </span>
        </div>
        <p className="mt-2 flex items-center gap-2 text-[1.1875rem] leading-snug text-[#1a0dab]">
          {legend ? <Mark n={3} /> : null}
          <span className="min-w-0 truncate">{fullTitle}</span>
        </p>
        <p className="mt-1 flex items-start gap-2 text-[0.8125rem] leading-relaxed text-[#4d5156]">
          {legend ? <span className="mt-0.5 inline-flex"><Mark n={4} /></span> : null}
          <span className="line-clamp-3 min-w-0">{clipText(description, META_DESCRIPTION_MAX)}</span>
        </p>
      </div>
      {legend ? (
        <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-[0.75rem] text-gray-text sm:grid-cols-2">
          {[
            ["Site icon and name", "The icon is chosen in Settings."],
            ["Page address", legend.address],
            ["Title", legend.title],
            ["Description", legend.description],
          ].map(([label, text], i) => (
            <li key={label} className="flex items-start gap-2">
              <span className="mt-px inline-flex"><Mark n={i + 1} /></span>
              <span>
                <strong className="font-semibold text-teal-dark">{label}:</strong> {text}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

/** Live preview for an article or job form (fields under translations.<locale>) */
export function TranslationPreview({
  locale,
  site,
  basePath,
  summaryField,
  summaryLabel,
  titleLabel,
  className,
}: {
  locale: AdminLocale;
  site: PreviewSite;
  basePath: string;
  summaryField: "excerpt" | "summary";
  summaryLabel: string;
  titleLabel: string;
  className?: string;
}) {
  const { control } = useFormContext();
  const t = `translations.${locale}`;
  const [slug, title, summary, seoTitle, seoDescription] = useWatch({
    control,
    name: [`${t}.slug`, `${t}.title`, `${t}.${summaryField}`, `${t}.seoTitle`, `${t}.seoDescription`],
  }) as (string | undefined)[];
  return (
    <div className={cn("bg-teal-dark/[0.03] p-4", className)}>
      <GooglePreview
        locale={locale}
        site={site}
        path={`${basePath}/${slug || "…"}`}
        title={seoTitle?.trim() || title?.trim() || titleLabel}
        description={seoDescription?.trim() || summary?.trim() || summaryLabel}
        legend={{
          address: "Built from the Slug field.",
          title: seoTitle?.trim() ? "From Meta title. Google cuts long titles." : `Meta title is empty, so ${titleLabel} is used.`,
          description: seoDescription?.trim() ? "From Meta description." : `Meta description is empty, so ${summaryLabel} is used, up to ${META_DESCRIPTION_MAX} characters.`,
        }}
      />
    </div>
  );
}
