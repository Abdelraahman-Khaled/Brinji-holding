import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { FilterOption } from "@/lib/data";
import { cn } from "@/lib/utils";

interface FilterBarProps {
  basePath: string;
  countries: FilterOption[];
  companies: FilterOption[];
  current: { country?: string; company?: string };
}

/** Two-row filter (countries above the rule, companies below) from the Partners/News mockups. */
export async function FilterBar({ basePath, countries, companies, current }: FilterBarProps) {
  const t = await getTranslations("common");

  const href = (next: { country?: string; company?: string }) => {
    const query: Record<string, string> = {};
    if (next.country) query.country = next.country;
    if (next.company) query.company = next.company;
    return { pathname: basePath, query };
  };

  const chip = (label: string, active: boolean, target: { country?: string; company?: string }) => (
    <Link
      href={href(target)}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-block whitespace-nowrap px-1 py-1.5 transition-colors hover:text-primary lg:p-0 lg:leading-d-22",
        // XD: all chips #797979 regular; the selected one only changes colour
        active ? "text-primary" : "text-gray-mid",
      )}
    >
      {label}
    </Link>
  );

  // XD (design px): 609 wide · "Filter" 22px in a 70px column · two 539px rows of 14px chips, 34 apart, from 22px in, on a 2px #797979 rule
  return (
    <div className="mx-auto flex max-w-2xl items-center gap-4 text-[0.8125rem] md:gap-6 lg:w-d-609 lg:max-w-none lg:gap-0 lg:text-14">
      <span className="shrink-0 text-14 text-gray-mid lg:w-d-70 lg:text-22">{t("filter")}</span>
      <div className="min-w-0 flex-1 lg:w-d-539 lg:flex-none">
        <div className="flex flex-wrap gap-x-5 border-b border-gray-text/60 pb-1.5 lg:flex-nowrap lg:gap-x-d-34 lg:border-b-2 lg:border-gray-mid lg:ps-d-22 lg:pb-d-4">
          {chip(t("all"), !current.country, { company: current.company })}
          {countries.map((c) => (
            <span key={c.value}>{chip(c.label, current.country === c.value, { country: c.value, company: current.company })}</span>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-5 pt-1.5 lg:flex-nowrap lg:gap-x-d-34 lg:ps-d-22 lg:pt-d-3">
          {chip(t("all"), !current.company, { country: current.country })}
          {companies.map((c) => (
            <span key={c.value}>{chip(c.label, current.company === c.value, { country: current.country, company: c.value })}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
