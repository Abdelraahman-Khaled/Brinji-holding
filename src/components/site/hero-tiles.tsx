"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import type { TimelineItem } from "@/lib/data";
import { cn } from "@/lib/utils";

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
          className="mt-1 block text-[0.8125rem] leading-snug text-primary lg:mt-d-3 lg:text-18 lg:leading-d-22 lg:text-balance"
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
 * Mobile: a swipeable strip of equal cards (two in view, the next one peeking) that starts on the page's
 * side padding, fades out towards the trailing edge while there is more to see, and shows dots for the
 * position. Mirrored in RTL (scrollLeft is 0 → negative there, hence the Math.abs).
 */
function MobileStrip({ items }: { items: TimelineItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [atEnd, setAtEnd] = useState(items.length <= 2);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const card = el.firstElementChild as HTMLElement | null;
      const step = card ? card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0") : el.clientWidth;
      const x = Math.abs(el.scrollLeft);
      const max = el.scrollWidth - el.clientWidth;
      setAtEnd(x >= max - 2);
      // at the very end the last card is the "current" one, even if two cards share the view
      setActive(x >= max - 2 ? items.length - 1 : Math.min(items.length - 1, Math.round(x / step)));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items.length]);

  // scrollIntoView honours the strip's scroll padding and the writing direction
  const go = (i: number) =>
    (ref.current?.children[i] as HTMLElement | undefined)?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });

  return (
    <div aria-hidden className="relative z-10 lg:hidden">
      <ol
        ref={ref}
        className={cn(
          "flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          !atEnd &&
            "[mask-image:linear-gradient(to_right,#000_88%,transparent)] rtl:[mask-image:linear-gradient(to_left,#000_88%,transparent)]",
        )}
      >
        {items.map((m, i) => (
          <li key={`${m.year}-${i}`} className="relative w-[42vw] max-w-56 shrink-0 snap-start ps-3 pt-1 pb-6">
            <Milestone shown={{ item: m, from: m.year - 12 }} delay={0.3 + Math.min(i, 5) * 0.15} lineClass="w-px" />
          </li>
        ))}
      </ol>
      {items.length > 2 ? (
        <div className="mt-3 flex justify-center gap-1.5">
          {items.map((m, i) => (
            <button
              key={`${m.year}-${i}`}
              type="button"
              tabIndex={-1}
              onClick={() => go(i)}
              className={cn(
                "h-1.5 rounded-full bg-primary transition-all duration-300",
                i === active ? "w-4.5 opacity-100" : "w-1.5 opacity-40",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Hero milestones. Screen readers get one plain list of all of them; the visual lists are decorative:
 * a horizontal scroll strip on mobile, and on desktop cards pinned to the cube corners of the background
 * (`stage` must be the box of the rendered cover image, see CubesHero).
 */
export function HeroTiles({ milestones, stage = false }: { milestones: TimelineItem[]; stage?: boolean }) {
  // Exactly the Timeline rows marked "Hero tile" in the dashboard, in the dashboard's order
  const items = milestones;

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
      <MobileStrip items={items} />
    </>
  );
}
