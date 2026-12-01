import Form from "next/form";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { Department } from "@/lib/data";
import { ROUTES } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ChevronIcon, SearchIcon } from "./hero-icons";

interface JobSearchProps {
  locale: Locale;
  cities: string[];
  departments: Department[];
  current: { q?: string; city?: string; department?: string };
}

const selectClass =
  "h-12 w-full appearance-none border-2 border-teal-dark bg-white ps-4 pe-12 text-14 text-gray-mid focus:outline-none focus-visible:ring-2 focus-visible:ring-primary md:text-18 lg:h-d-66 lg:border-3 lg:ps-d-21 lg:pe-d-70 lg:text-25 lg:leading-d-30";

// XD chevron: 40×22, 15px from the end, 25px from the top
const chevronClass =
  "pointer-events-none absolute end-3 top-1/2 h-3.5 w-6 -translate-y-1/2 text-teal-dark lg:end-d-15 lg:top-d-25 lg:h-d-22 lg:w-d-40 lg:translate-y-0";

/** Search box + city/department selects (GET form, results are server-rendered). */
export async function JobSearch({ locale, cities, departments, current }: JobSearchProps) {
  const t = await getTranslations("careers");
  // XD (design px): 849 wide · search 66 tall with a 3px #083733 border and a 66px button · selects 413 / 412, 24 apart, 25 below
  return (
    <Form action={`/${locale}${ROUTES.careers}`} scroll={false} className="mx-auto flex max-w-[34.5rem] flex-col gap-4 lg:w-d-849 lg:max-w-none lg:gap-d-25" role="search">
      <div className="flex h-12 border-2 border-teal-dark lg:h-d-66 lg:border-0">
        <label htmlFor="job-q" className="sr-only">
          {t("searchPlaceholder")}
        </label>
        <input
          id="job-q"
          name="q"
          type="search"
          defaultValue={current.q}
          placeholder={t("searchPlaceholder")}
          className="min-w-0 flex-1 bg-white px-4 text-14 text-teal-dark placeholder:text-gray-mid focus:outline-none md:text-18 lg:h-full lg:border-3 lg:border-e-0 lg:border-teal-dark lg:ps-d-21 lg:pe-d-16 lg:text-25 lg:leading-d-30"
        />
        <button
          type="submit"
          aria-label={t("searchButton")}
          className="flex w-12 shrink-0 items-center justify-center bg-teal-dark text-white transition-colors hover:bg-primary lg:w-d-66"
        >
          <SearchIcon className="size-6 lg:size-d-41" />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[calc(var(--u)*413)_calc(var(--u)*412)] lg:gap-d-24">
        <div className="relative">
          <label htmlFor="job-city" className="sr-only">
            {t("selectCity")}
          </label>
          <select id="job-city" name="city" defaultValue={current.city ?? ""} className={selectClass}>
            <option value="">{t("selectCity")}</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <ChevronIcon className={chevronClass} />
        </div>
        <div className="relative">
          <label htmlFor="job-dept" className="sr-only">
            {t("selectDepartment")}
          </label>
          {/* XD: this placeholder starts 33px in (the city one 24px) */}
          <select id="job-dept" name="department" defaultValue={current.department ?? ""} className={cn(selectClass, "lg:ps-d-30")}>
            <option value="">{t("selectDepartment")}</option>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
          <ChevronIcon className={chevronClass} />
        </div>
      </div>
    </Form>
  );
}
