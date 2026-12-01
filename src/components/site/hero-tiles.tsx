"use client";

import { motion } from "framer-motion";
import type { TimelineItem } from "@/lib/data";

/**
 * Desktop tiles from the XD (1920×937 hero, design px): x/y = gold line start, h = line height,
 * pad = gap from the line to the text, pt = space above the year (the artboard is not uniform).
 */
const TILES = [
  { x: 845, y: 173, h: 84, pad: 12, pt: 14 },
  { x: 1139, y: 371, h: 114, pad: 7, pt: 10 },
  { x: 1328, y: 173, h: 110, pad: 5, pt: 14 },
  { x: 1328, y: 521, h: 97, pad: 6, pt: 3 },
  { x: 1626, y: 173, h: 237, pad: 6, pt: 13 },
];

export function HeroTiles({ milestones }: { milestones: TimelineItem[] }) {
  const items = milestones.slice(0, TILES.length);

  return (
    <ol className="relative z-10 flex snap-x gap-6 overflow-x-auto px-4 pb-2 lg:static lg:block lg:overflow-visible lg:p-0">
      {items.map((m, i) => (
        <motion.li
          key={`${m.year}-${i}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="hero-tile shrink-0 snap-start border-s border-primary ps-3 pt-1 pb-6 lg:absolute lg:start-(--start) lg:top-(--top) lg:h-(--h) lg:w-[11%] lg:border-s-2 lg:ps-(--pad) lg:pt-(--pt) lg:pb-0"
          style={{
            ["--start" as string]: `${(TILES[i].x / 1920) * 100}%`,
            ["--top" as string]: `${(TILES[i].y / 937) * 100}%`,
            ["--h" as string]: `calc(var(--u) * ${TILES[i].h})`,
            ["--pad" as string]: `calc(var(--u) * ${TILES[i].pad})`,
            ["--pt" as string]: `calc(var(--u) * ${TILES[i].pt})`,
          }}
        >
          <span className="block text-25 leading-none text-primary lg:text-34">{m.year}</span>
          <span className="mt-1 block max-w-40 text-[0.8125rem] leading-snug text-primary lg:mt-d-3 lg:max-w-none lg:text-18 lg:leading-d-22 lg:text-balance">{m.title}</span>
        </motion.li>
      ))}
    </ol>
  );
}
