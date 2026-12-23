import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/lib/faq";

/** Questions and answers under an article: works without JavaScript, and closed answers are in the page for search engines */
export function Faq({ id, title, items }: { id: string; title: string; items: FaqItem[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-14 scroll-mt-32">
      <h2 id={`${id}-title`} className="border-b-2 border-teal-dark pb-1 text-34">
        {title}
      </h2>
      <div className="divide-y divide-black/10 border-b border-black/10">
        {items.map((item, i) => (
          <details key={i} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-18 font-bold text-teal-dark hover:text-primary [&::-webkit-details-marker]:hidden">
              <h3 className="text-18 font-bold">{item.question}</h3>
              <ChevronDown aria-hidden className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <p className="pb-6 text-18 leading-relaxed whitespace-pre-line">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
