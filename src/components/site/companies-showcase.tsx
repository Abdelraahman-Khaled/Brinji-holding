"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Company } from "@/lib/data";
import { ROUTES } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Img } from "./img";

/**
 * "Companies" list from the home mockup: three rows visible, the middle one enlarged
 * with a gold rule. Rotates automatically (paused on hover/focus) and is clickable.
 */
export function CompaniesShowcase({ title, companies: all }: { title: string; companies: Company[] }) {
  // XD start state: B2B above, SAWAB active, Top Brands below (default order is SAWAB, B2B Syria, Top Brands, …)
  const companies = all.length > 2 ? [all[1], all[0], ...all.slice(2)] : all;
  const reduce = useReducedMotion();
  const [active, setActive] = useState(Math.min(1, companies.length - 1));
  const [paused, setPaused] = useState(false);
  const count = companies.length;

  useEffect(() => {
    if (reduce || paused || count < 2) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % count), 3500);
    return () => window.clearInterval(id);
  }, [reduce, paused, count]);

  if (count === 0) return null;
  const visible = [-1, 0, 1].map((offset) => ({ offset, index: (active + offset + count) % count }));

  // XD (design px): title baseline 309px below the band above · rows 222px tall starting 257px below the title ·
  // labels 150px outside the content edge · logos centred on the page · 3px rule from 305px right of centre, 394 long
  return (
    <section className="overflow-hidden py-20 lg:pt-d-188 lg:pb-d-228">
      <div className="container-site">
        <h2 className="text-center text-151 lg:leading-d-151">{title}</h2>

        <div
          className="relative mt-14 lg:mt-d-257"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <ul className="flex flex-col">
            <AnimatePresence initial={false} mode="popLayout">
              {visible.map(({ offset, index }) => {
                const c = companies[index];
                const isActive = offset === 0;
                return (
                  <motion.li
                    key={c.slug}
                    layout
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -40 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:relative lg:h-d-222"
                  >
                    <Link
                      href={`${ROUTES.businesses}/${c.slug}`}
                      onClick={(e) => {
                        if (!isActive) {
                          e.preventDefault();
                          setActive(index);
                        }
                      }}
                      className="grid grid-cols-[minmax(0,10rem)_1fr] items-center gap-6 py-6 sm:grid-cols-[minmax(0,16rem)_1fr] lg:absolute lg:inset-0 lg:block lg:p-0"
                    >
                      {/* 44/52px labels in a 550px column (up to the logo), balanced onto at most two lines */}
                      <span
                        className={cn(
                          "text-18 text-gray-text transition-colors text-balance md:text-25 lg:absolute lg:start-[max(calc(var(--u)*-150),calc((100%-100vw)/2+1rem))] lg:top-1/2 lg:w-d-550 [&:lang(ar)]:leading-[1.5] lg:text-44 lg:leading-[1.1]",
                          // XD baselines: active row centre +11, outer rows about +25
                          isActive ? "lg:translate-y-[calc(-50%-var(--u)*12)] lg:text-52" : "lg:translate-y-[calc(-50%+var(--u)*12)]",
                        )}
                      >
                        {c.activity}
                      </span>
                      <span className="flex items-center gap-6 lg:absolute lg:inset-y-0 lg:start-1/2 lg:-translate-x-1/2 lg:gap-0 rtl:lg:translate-x-1/2">
                        <Img
                          src={c.logo}
                          alt={c.name}
                          sizes="(min-width: 1024px) 360px, 45vw"
                          className={cn(
                            "w-auto shrink-0 transition-all duration-500",
                            isActive ? "h-16 sm:h-24 lg:h-d-150 lg:max-w-d-540 lg:object-contain" : "h-10 opacity-80 sm:h-14 lg:h-d-120 lg:max-w-d-260 lg:object-contain lg:opacity-100",
                          )}
                        />
                        <motion.span
                          aria-hidden
                          className="h-0.5 flex-1 origin-left bg-primary rtl:origin-right lg:hidden"
                          initial={false}
                          animate={{ scaleX: isActive ? 1 : 0 }}
                          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </span>
                      {/* desktop rule: 305px right of the page centre, 394 long, 3px */}
                      <motion.span
                        aria-hidden
                        className="hidden origin-left bg-primary rtl:origin-right lg:absolute lg:top-1/2 lg:block lg:h-d-3 lg:w-d-394 lg:start-[calc(50%+var(--u)*305)]"
                        initial={false}
                        animate={{ scaleX: isActive ? 1 : 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </Link>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {/* XD: white fades over the outer logos only (labels stay solid) */}
          <div aria-hidden className="pointer-events-none absolute top-0 hidden h-d-210 w-d-640 -translate-x-1/2 bg-linear-to-b from-white to-transparent lg:start-1/2 lg:block rtl:translate-x-1/2" />
          <div aria-hidden className="pointer-events-none absolute bottom-0 hidden h-d-210 w-d-640 -translate-x-1/2 bg-linear-to-t from-white to-transparent lg:start-1/2 lg:block rtl:translate-x-1/2" />

          <div className="mt-8 flex justify-center gap-0.5 lg:hidden" role="tablist" aria-label={title}>
            {companies.map((c, i) => (
              <button
                key={c.slug}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={c.name}
                onClick={() => setActive(i)}
                className="group flex h-6 min-w-6 items-center justify-center px-0.5"
              >
                <span className={cn("h-1.5 rounded-full transition-all", i === active ? "w-8 bg-primary" : "w-3 bg-primary/30 group-hover:bg-primary/60")} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
