"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";
import type { SiteImage } from "@/content/types";
import { Img } from "./img";

/**
 * Our Businesses band background: the night photo, with the sunrise photo fading in as the band scrolls
 * into view: it stays dark until the band is well on screen, then rises, fully risen while the sun is
 * still around the middle of the screen (scrolling back up sets it again). Reduced motion shows the sunrise directly.
 */
export function BandSunrise({ night, sunrise, className }: { night: SiteImage; sunrise: SiteImage; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "start 0.2"] });
  // a little smoothing so the light doesn't step with the mouse wheel
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  // a short dark hold so the night photo is seen first; fully risen while the sun is still mid-screen
  const opacity = useTransform(progress, [0, 0.12, 1], [0, 0, 1]);
  // desktop: pin the photo at its floor line (43.5% down), so on screens wider than the 1920 design the
  // enlarged photo grows around that line instead of pushing the floor down into the text
  const imgClass = "object-cover object-[50%_35%] lg:object-[50%_43.5%]";

  return (
    <div ref={ref} className={className}>
      <Img src={night} alt="" fill sizes="100vw" className={imgClass} />
      <motion.div className="absolute inset-0" style={{ opacity: reduce ? 1 : opacity }}>
        <Img src={sunrise} alt="" fill sizes="100vw" className={imgClass} />
      </motion.div>
    </div>
  );
}
