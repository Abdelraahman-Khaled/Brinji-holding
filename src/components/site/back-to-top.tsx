"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

/** The four-point star from the Brinji logo (same shape as ./star). */
const STAR = "M50 0C53 30 70 47 100 50C70 53 53 70 50 100C47 70 30 53 0 50C30 47 47 30 50 0Z";

/**
 * Back-to-top button: the brand star, outlined in gold, filling with gold from the bottom up as the
 * page scrolls down (full at the end of the page). Appears after the first screen.
 */
export function BackToTop() {
  const t = useTranslations("common");
  const reduce = useReducedMotion();
  const clipId = useId();
  const { scrollYProgress, scrollY } = useScroll();
  // smooth the fill a little so it doesn't jitter with the wheel
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 30, restDelta: 0.001 });
  const fillY = useTransform(progress, [0, 1], [100, 0]);
  const fillH = useTransform(progress, [0, 1], [0, 100]);
  const [visible, setVisible] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(
    () =>
      scrollY.on("change", (y) => {
        setVisible(y > window.innerHeight * 0.6);
        // near the bottom, lift above the footer's legal links so it never covers them
        setAtEnd(y + window.innerHeight > document.documentElement.scrollHeight - 140);
      }),
    [scrollY],
  );

  return (
    <button
      type="button"
      aria-label={t("backToTop")}
      title={t("backToTop")}
      onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })}
      className={cn(
        "group fixed end-4 bottom-4 z-40 size-12 transition-all duration-300 md:end-6 md:bottom-6 lg:end-8 lg:bottom-8 lg:size-14",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
        !visible ? "pointer-events-none translate-y-3 opacity-0" : atEnd ? "-translate-y-20 opacity-100" : "translate-y-0 opacity-100",
      )}
    >
      <svg viewBox="-6 -6 112 112" aria-hidden="true" className="size-full drop-shadow-[0_2px_6px_rgb(0_0_0/0.25)] transition-transform duration-300 group-hover:-translate-y-0.5">
        <defs>
          <clipPath id={clipId}>
            <motion.rect x="-6" width="112" style={{ y: fillY, height: fillH }} />
          </clipPath>
        </defs>
        {/* light inside so the outline reads on dark sections too */}
        <path d={STAR} fill="rgb(255 255 255 / 0.85)" />
        {/* gold fill = how far down the page you are */}
        <path d={STAR} clipPath={`url(#${clipId})`} className="fill-primary" />
        <path d={STAR} fill="none" strokeWidth="4" strokeLinejoin="round" className="stroke-primary" />
      </svg>
    </button>
  );
}
