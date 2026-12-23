"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/article";
import { cn } from "@/lib/utils";

/** The section being read: the last heading that has passed under the navigation bar */
function useActiveHeading(items: TocItem[]) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.3;
      let current = items[0]?.id;
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // the last sections may be too short to ever reach the line
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) current = items[items.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);
  return active;
}

/** Desktop: fixed beside the article, on the start side (left in English, right in Arabic) */
export function ArticleToc({ items, title }: { items: TocItem[]; title: string }) {
  const active = useActiveHeading(items);
  return (
    <nav aria-label={title} className="sticky top-[calc(var(--u)*143+2rem)] max-h-[calc(100svh-var(--u)*143-4rem)] overflow-y-auto">
      <p className="mb-3 text-18 font-bold text-teal-dark">{title}</p>
      <ol className="border-s border-teal-dark/15">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={item.id === active ? "location" : undefined}
              className={cn(
                "-ms-px block border-s-2 py-2 ps-4 text-16 leading-snug transition-colors hover:text-primary",
                item.id === active ? "border-primary font-bold text-primary" : "border-transparent text-gray-text",
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Phones and tablets: a list that opens above the text */
export function MobileToc({ items, title }: { items: TocItem[]; title: string }) {
  return (
    <details className="group mt-10 border border-teal-dark/15 bg-gray-light lg:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-18 font-bold text-teal-dark [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <ol className="border-t border-teal-dark/10 px-5 py-2">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="block py-2.5 text-16 leading-snug text-gray-text hover:text-primary">
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
