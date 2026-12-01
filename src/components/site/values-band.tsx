import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

interface ValuesCopy {
  title: string;
  body: string;
  visionTitle: string;
  visionBody: string;
  missionTitle: string;
  missionBody: string;
}

/**
 * Gold band: Our values / Vision / Mission.
 *
 * Desktop follows the XD band (667px tall, design px):
 * - "Our values" (128px) starts 21px outside the content edge, 148px from the top;
 *   the paragraph is a 672px column starting at x=980, 18px lower.
 * - The Vision / Mission row starts 100px below the heading, is 204px tall and is split by a
 *   2px white divider at x=933: Vision 304 + 341 wide, Mission 34px after the divider, 345 + 341.
 */
export function ValuesBand({ copy }: { copy: ValuesCopy }) {
  const items = [
    { title: copy.visionTitle, body: copy.visionBody },
    { title: copy.missionTitle, body: copy.missionBody },
  ];
  return (
    <section className="bg-primary py-20 text-white lg:h-d-667 lg:pt-d-148 lg:pb-0">
      <div className="container-site">
        <Reveal className="grid items-center gap-6 lg:ms-[calc(var(--u)*-21)] lg:grid-cols-[calc(var(--u)*711)_calc(var(--u)*672)] lg:items-start lg:gap-0">
          <h2 className="text-128 text-white lg:leading-d-128">{copy.title}</h2>
          <p className="text-14 leading-relaxed md:text-18 lg:mt-d-18 lg:text-20 lg:leading-d-24">{copy.body}</p>
        </Reveal>

        <div className="mt-16 grid gap-12 lg:mt-d-100 lg:ms-[calc(var(--u)*-24)] lg:flex lg:h-d-204 lg:items-center lg:gap-0">
          {items.map((item, i) => (
            <Reveal
              key={item.title}
              delay={i * 0.15}
              className={cn(
                "grid items-center gap-4 sm:grid-cols-[auto_1fr] sm:gap-8 lg:flex lg:h-full lg:shrink-0 lg:items-center lg:gap-0",
                i === 0 ? "lg:w-d-669 lg:border-e-2 lg:border-white" : "lg:ps-d-34",
              )}
            >
              <h3 className={cn("text-54 text-white lg:shrink-0 lg:text-85 lg:leading-d-85", i === 0 ? "lg:w-d-304" : "lg:w-d-345")}>{item.title}</h3>
              <p className="max-w-[17rem] text-14 leading-relaxed lg:w-d-341 lg:max-w-none lg:text-20 lg:leading-d-24">{item.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
