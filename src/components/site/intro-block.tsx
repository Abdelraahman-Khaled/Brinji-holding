import { getTranslations } from "next-intl/server";
import { Reveal } from "./reveal";
import { CountUp } from "./motion";
import { cn } from "@/lib/utils";

interface IntroCopy {
  titleLine1: string;
  titleLine2: string;
  titleLine3: string;
  titleAccent: string;
  body: string;
  statFounded: string;
  statCompanies: string;
  statCountries: string;
}

/** "A holding company with a long-term vision" + key figures (Home & The Holding). */
export async function IntroBlock({ copy, variant = "home" }: { copy: IntroCopy; variant?: "home" | "holding" }) {
  const t = await getTranslations("stats");
  const stats = [
    { value: copy.statFounded, label: t("founded") },
    { value: copy.statCompanies, label: t("companies") },
    { value: copy.statCountries, label: t("countries") },
  ];

  // XD (design px). Home: title starts 116px below the nav, values band 304px below the stats row.
  // The Holding: the same block sits 67px lower; its structure paragraph follows 189px after the stats.
  const pad = variant === "holding" ? "lg:pt-d-183 lg:pb-d-189" : "lg:pt-d-116 lg:pb-d-304";
  // stat columns: 220 / 289 / 304 wide, 3px gold dividers, 183px tall; the paragraph is the 535px column after them
  const cols = ["lg:w-d-220 lg:items-start", "lg:w-d-289 lg:border-s-3 lg:pe-d-18", "lg:w-d-304 lg:border-s-3"];
  return (
    <section className={cn("py-20", pad)}>
      <div className="container-site">
        <Reveal>
          <h2 className="ps-0 text-54 leading-[1.05] lg:ps-d-18 lg:text-85 lg:leading-d-103">
            <span className="block">{copy.titleLine1}</span>
            <span className="block">{copy.titleLine2}</span>
            <span className="block lg:leading-d-87">
              {copy.titleLine3} <span className="text-150 leading-[0.8] lg:leading-[0]">{copy.titleAccent}</span>
            </span>
          </h2>
        </Reveal>

        <div className="mt-6 h-0.5 w-full bg-primary lg:mt-d-21 lg:ms-d-1 lg:w-d-1347" />

        <div className="mt-8 grid gap-10 lg:mt-d-27 lg:flex lg:h-d-183 lg:gap-0">
          <dl className="grid grid-cols-3 lg:flex">
            {stats.map((s, i) => (
              <Reveal
                key={s.label}
                delay={i * 0.1}
                className={cn(
                  "flex flex-col items-center justify-center border-primary px-2 text-center not-last:border-e-2 lg:h-d-183 lg:justify-start lg:px-0 lg:pt-d-30 lg:not-last:border-e-0",
                  cols[i],
                )}
              >
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-54 font-bold leading-none text-primary tabular-nums lg:text-81 lg:leading-d-81">
                  <CountUp value={s.value} />
                </dd>
                <dd
                  aria-hidden
                  className="mt-3 max-w-28 text-[0.6875rem] font-bold uppercase leading-tight text-primary md:text-14 lg:mt-d-23 lg:flex lg:h-d-48 lg:w-d-165 lg:max-w-none lg:items-center lg:justify-center lg:text-20 lg:leading-d-24"
                >
                  {s.label}
                </dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={0.2} className="lg:w-d-535 lg:shrink-0">
            <p
              className="text-14 leading-relaxed [&_strong]:text-gray-text md:text-18 lg:text-20 lg:leading-d-24"
              dangerouslySetInnerHTML={{ __html: copy.body }}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
