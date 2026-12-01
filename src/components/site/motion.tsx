"use client";

import { animate, motion, useInView, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Entrance on mount (hero elements above the fold). */
export function FadeIn({
  delay = 0,
  y = 16,
  scale,
  fromOpacity = 0,
  children,
  ...rest
}: HTMLMotionProps<"div"> & { delay?: number; y?: number; scale?: number; /** 1 = never hidden (use for the hero logo / LCP image) */ fromOpacity?: number }) {
  return (
    <motion.div
      initial={{ opacity: fromOpacity, y, ...(scale ? { scale } : {}) }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Hero page title: the text fades in and the gold rule draws out from the title
 * towards the screen edge (mirrored in RTL via the CSS origin).
 */
export function HeroTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="relative">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease: EASE }} className={className}>
        {children}
      </motion.div>
      <motion.span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-primary rtl:origin-right lg:h-d-3"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
      />
    </div>
  );
}

/**
 * Counts up to `value` when scrolled into view. The final number is rendered on the
 * server (and kept for reduced-motion users), so it never shows a wrong value without JS.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const target = Number.parseInt(value, 10);
  const numeric = /^\d+$/.test(value) && Number.isFinite(target);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || reduce || !numeric) return;
    // Years count up from a nearby value, small figures from zero
    const from = target > 100 ? target - 40 : 0;
    const controls = animate(from, target, {
      duration: target > 100 ? 1.4 : 1.1,
      ease: EASE,
      onUpdate: (v) => setDisplay(String(Math.round(v))),
    });
    return () => controls.stop();
  }, [inView, reduce, numeric, target]);

  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden>{display}</span>
    </span>
  );
}
