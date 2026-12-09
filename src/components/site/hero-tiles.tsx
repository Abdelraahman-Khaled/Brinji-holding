"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useLocale } from "next-intl";
import type { TimelineItem } from "@/lib/data";

/**
 * Desktop slots, in image pixels of the 1920×1080 cube field (`hero/cubes`): x/y = the top-left corner of a
 * cube face (where the gold line starts), w = room for the text before the next cube edge, h = line height,
 * pad = gap from the line to the text, pt = space above the year. The order is the reading order from the XD
 * (a zig-zag through the field), five slots as in the XD.
 */
const SLOTS = [
  { x: 844, y: 173, w: 270, h: 84, pad: 12, pt: 14 },
  { x: 1139, y: 371, w: 170, h: 114, pad: 7, pt: 10 },
  { x: 1327, y: 173, w: 270, h: 110, pad: 5, pt: 14 },
  { x: 1327, y: 521, w: 270, h: 97, pad: 6, pt: 3 }, // XD: mid-face, not on a cube corner
  { x: 1623, y: 173, w: 270, h: 237, pad: 6, pt: 13 },
] as const;

/**
 * TEMPORARY demo data: placeholder milestones added to the hero (not the timeline section) so there are more
 * than five and the rotation can be seen. Set to false, or delete this block, once the real milestones are in.
 */
const DEMO_MILESTONES = true;
const DEMO_YEARS = [2008, 2011, 2018, 2020, 2022];
function demoMilestones(locale: string, real: TimelineItem[]): TimelineItem[] {
  const taken = new Set(real.map((m) => m.year));
  return DEMO_YEARS.filter((y) => !taken.has(y)).map((year, i) => ({
    year,
    title: locale === "ar" ? `حدث تجريبي ${i + 1}` : `Demo milestone ${i + 1}`,
    description: "",
    inHero: true,
  }));
}

/** One card swaps every ROTATE_MS once there are more milestones than slots */
const ROTATE_MS = 5000;
const EASE = [0.22, 1, 0.36, 1] as const;

type Shown = { item: TimelineItem; from: number };

/** Year that counts up from `from` to `to` (the text is hidden behind its mask while it starts). */
function YearCounter({ from, to, delay }: { from: number; to: number; delay: number }) {
  const reduce = useReducedMotion();
  const value = useMotionValue(reduce ? to : from);
  const rounded = useTransform(value, (v) => Math.round(v).toString());

  useEffect(() => {
    if (reduce) {
      value.set(to);
      return;
    }
    const controls = animate(value, to, { duration: 1.1, delay, ease: EASE });
    return () => controls.stop();
  }, [to, delay, reduce, value]);

  return <motion.span>{rounded}</motion.span>;
}

/** Gold line drawing down, year counting up, title rising out of a mask; reversed on exit. */
function Milestone({ shown, delay, lineClass }: { shown: Shown; delay: number; lineClass: string }) {
  const { item, from } = shown;
  return (
    <>
      <motion.span
        aria-hidden
        className={`absolute inset-y-0 start-0 origin-top bg-primary ${lineClass}`}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1, transition: { duration: 0.7, delay, ease: EASE } }}
        exit={{ scaleY: 0, transition: { duration: 0.45, delay: 0.15, ease: EASE } }}
      />
      <span className="block overflow-hidden">
        <motion.span
          className="block text-25 leading-none text-primary lg:text-34"
          initial={{ y: "105%" }}
          animate={{ y: 0, transition: { duration: 0.7, delay: delay + 0.2, ease: EASE } }}
          exit={{ y: "-105%", transition: { duration: 0.4, ease: EASE } }}
        >
          <YearCounter from={from} to={item.year} delay={delay + 0.2} />
        </motion.span>
      </span>
      <span className="block overflow-hidden">
        <motion.span
          className="mt-1 block max-w-40 text-[0.8125rem] leading-snug text-primary lg:mt-d-3 lg:max-w-none lg:text-18 lg:leading-d-22 lg:text-balance"
          initial={{ y: "105%", opacity: 0 }}
          animate={{ y: 0, opacity: 1, transition: { duration: 0.7, delay: delay + 0.35, ease: EASE } }}
          exit={{ y: "-105%", opacity: 0, transition: { duration: 0.4, delay: 0.05, ease: EASE } }}
        >
          {item.title}
        </motion.span>
      </span>
    </>
  );
}

/** Desktop: milestones pinned to cube corners; with more than five, they rotate through the slots. */
function DesktopTiles({ items }: { items: TimelineItem[] }) {
  const reduce = useReducedMotion();
  const count = Math.min(items.length, SLOTS.length);
  const rotates = items.length > SLOTS.length && !reduce;

  // the first entrance counts each year up from a decade or so before it
  const [shown, setShown] = useState<Shown[]>(() => items.slice(0, count).map((item) => ({ item, from: item.year - 12 })));
  const [entered, setEntered] = useState(false);
  const next = useRef(count); // next milestone to show
  const slot = useRef(0); // next slot to swap (always the one holding the oldest of the visible window)
  const paused = useRef(false);

  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), 1500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!rotates) return;
    const id = window.setInterval(() => {
      if (paused.current || document.visibilityState !== "visible") return;
      const s = slot.current;
      const item = items[next.current % items.length];
      setShown((prev) => prev.map((p, i) => (i === s ? { item, from: p.item.year } : p)));
      next.current = (next.current + 1) % items.length;
      slot.current = (s + 1) % count;
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [rotates, items, count]);

  return (
    <ol
      aria-hidden
      className="pointer-events-none absolute inset-0 [--s:calc(100cqw/1920)]"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      {shown.map((s, i) => {
        const p = SLOTS[i];
        return (
          <li
            key={i}
            className="pointer-events-auto absolute start-(--x) top-(--y) h-(--h) w-(--w) ps-(--pad) pt-(--pt)"
            style={{
              ["--x" as string]: `${(p.x / 1920) * 100}%`,
              ["--y" as string]: `${(p.y / 1080) * 100}%`,
              // never past the screen edge: the cover crop can push the outer cubes to the edge of the viewport
              // (stage centre + half the viewport = visible edge, in stage coordinates)
              ["--w" as string]: `min(calc(var(--s) * ${p.w}), calc(50cqw + 50vw - var(--s) * ${p.x} - 1.75rem))`,
              ["--h" as string]: `calc(var(--s) * ${p.h})`,
              ["--pad" as string]: `calc(var(--s) * ${p.pad})`,
              ["--pt" as string]: `calc(var(--s) * ${p.pt})`,
            }}
          >
            <AnimatePresence mode="wait" initial>
              <motion.div key={`${s.item.year}-${s.item.title}`} className="contents">
                <Milestone shown={s} delay={entered ? 0 : 0.3 + i * 0.15} lineClass="w-0.5" />
              </motion.div>
            </AnimatePresence>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Hero milestones. Screen readers get one plain list of all of them; the visual lists are decorative:
 * a horizontal scroll strip on mobile, and on desktop cards pinned to the cube corners of the background
 * (`stage` must be the box of the rendered cover image, see CubesHero).
 */
export function HeroTiles({ milestones, stage = false }: { milestones: TimelineItem[]; stage?: boolean }) {
  const locale = useLocale();
  const items = useMemo(
    () =>
      [...milestones, ...(DEMO_MILESTONES ? demoMilestones(locale, milestones) : [])].sort((a, b) => a.year - b.year),
    [milestones, locale],
  );

  // remount (restart the rotation) when the data changes: admin edits, locale switch
  if (stage) return <DesktopTiles key={items.map((m) => `${m.year}:${m.title}`).join("|")} items={items} />;

  return (
    <>
      <ol className="sr-only">
        {items.map((m, i) => (
          <li key={`${m.year}-${i}`}>
            {m.year}: {m.title}
          </li>
        ))}
      </ol>
      <ol aria-hidden className="relative z-10 flex snap-x gap-6 overflow-x-auto px-4 pb-2 lg:hidden">
        {items.map((m, i) => (
          <li key={`${m.year}-${i}`} className="relative shrink-0 snap-start ps-3 pt-1 pb-6">
            <Milestone shown={{ item: m, from: m.year - 12 }} delay={0.3 + Math.min(i, 5) * 0.15} lineClass="w-px" />
          </li>
        ))}
      </ol>
    </>
  );
}
