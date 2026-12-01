import type { TimelineItem } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

/**
 * Vertical zig-zag timeline (The Holding).
 *
 * Desktop follows the XD inside a centred 1920px frame (design px):
 * - 3px gold line at x=916, from the first tick to the last.
 * - Left items: year ends at x=847 with its title centred under it; the 250px description ends at x=871;
 *   tick from x=870, 47 long.
 * - Right items: year, title and description start at x=1000; tick from the line, 69 long.
 * - Tick-to-tick distances as in the artboard; the year baseline sits 28px (left) / 21px (right) below its tick.
 */
const TICK_GAPS = [198, 201, 259, 267, 259, 265, 259];
const DEFAULT_GAP = 259;
const TICK_LEFT = 32; // tick offset from the item top (left items)
const TICK_RIGHT = 39; // right items sit a little higher relative to their tick
const LAST_ROW = 170;

export function Timeline({ items, title }: { items: TimelineItem[]; title: string }) {
  return (
    // values band above ends 200px before the first item · gallery band starts 110px after the last
    <section aria-label={title} className="py-20 lg:pt-d-200 lg:pb-d-110">
      <div className="container-site lg:mx-auto lg:w-d-1920 lg:max-w-none lg:px-0">
        <h2 className="sr-only">{title}</h2>
        <ol className="relative mx-auto max-w-3xl before:absolute before:inset-y-0 before:start-4 before:w-0.5 before:bg-primary md:before:start-1/2 md:before:-translate-x-1/2 lg:max-w-none lg:before:hidden rtl:md:before:translate-x-1/2">
          {items.map((item, i) => {
            const startSide = i % 2 === 0;
            const last = i === items.length - 1;
            const tick = startSide ? TICK_LEFT : TICK_RIGHT;
            const nextTick = startSide ? TICK_RIGHT : TICK_LEFT;
            const gap = TICK_GAPS[i] ?? DEFAULT_GAP;
            return (
              <li
                key={`${item.year}-${i}`}
                className={cn(
                  "relative ps-12 pb-12 md:w-1/2 md:ps-0 md:pb-8 lg:w-auto lg:pb-0",
                  startSide ? "md:pe-10 md:text-end lg:pe-d-1073" : "md:ms-auto md:ps-10 lg:ms-0 lg:ps-d-1000",
                  i > 0 && "md:-mt-8 lg:mt-0",
                  // desktop row height = distance to the next tick
                  last ? "lg:h-(--last)" : "lg:h-(--row)",
                )}
                style={{
                  ["--row" as string]: `calc(var(--u) * ${gap + tick - nextTick})`,
                  ["--last" as string]: `calc(var(--u) * ${LAST_ROW})`,
                }}
              >
                {/* desktop: line segment from this tick to the next one */}
                {!last ? (
                  <span
                    aria-hidden
                    className="absolute hidden w-d-3 bg-primary lg:start-d-916 lg:top-(--t) lg:bottom-(--b) lg:block"
                    style={{ ["--t" as string]: `calc(var(--u) * ${tick})`, ["--b" as string]: `calc(var(--u) * ${-nextTick})` }}
                  />
                ) : null}
                {/* tick from the text to the line */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-[1.6rem] h-0.5 w-6 bg-primary start-4 md:w-8 lg:top-(--t) lg:h-d-3",
                    startSide ? "md:start-auto md:end-0 lg:end-auto lg:start-d-870 lg:w-d-47" : "md:start-0 lg:start-d-916 lg:w-d-69",
                  )}
                  style={{ ["--t" as string]: `calc(var(--u) * ${tick})` }}
                />
                <Reveal y={16}>
                  {/* year with its title centred under it (XD); the title may overhang the year without widening it */}
                  <div className="lg:inline-block lg:text-center">
                    <p className="text-54 font-bold leading-none text-primary lg:text-75 lg:leading-d-75">{item.year}</p>
                    <h3 className="mt-2 text-14 leading-snug lg:mx-[calc(var(--u)*-30)] lg:mt-0 lg:text-center lg:text-balance lg:text-20 lg:font-bold lg:leading-d-28">{item.title}</h3>
                  </div>
                  <p
                    className={cn(
                      "mt-2 max-w-60 text-[0.8125rem] leading-relaxed lg:mt-d-6 lg:w-d-250 lg:max-w-none lg:text-14 lg:leading-d-21",
                      startSide && "md:ms-auto lg:me-[calc(var(--u)*-24)]",
                    )}
                  >
                    {item.description}
                  </p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
