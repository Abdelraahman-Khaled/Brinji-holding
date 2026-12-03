import { cn } from "@/lib/utils";

/**
 * Gold heading resting on a full-width rule ("Latest Jobs", country names on Contact).
 *
 * The heading uses 1em lines, so its baseline sits 0.8em below the top. The rule starts `barOffset`
 * design px above the baseline and is 10 design px thick (XD: Careers 2px, Contact 3px); the block
 * ends at the bottom of the rule.
 */
export function TitleOnLine({
  children,
  as: Tag = "h2",
  className,
  id,
  barOffset = 2,
}: {
  children: React.ReactNode;
  as?: "h2" | "h3";
  className?: string;
  id?: string;
  /** design px between the rule's top edge and the text baseline */
  barOffset?: number;
}) {
  return (
    <div
      className={cn(
        "relative text-center [--bar-h:4px] lg:[--bar-h:calc(var(--u)*10)]",
        // Latin: the rule starts just above the baseline (XD). Arabic (Almarai): dots and marks below the
        // line reach ~1.09em (the hamza of إ), so the rule starts just under them instead of covering them.
        "[--bar-top:calc(0.8em-var(--u)*var(--bar-o))] [&:lang(ar)]:[--bar-top:1.12em]",
        "h-[calc(var(--bar-top)+var(--bar-h))]",
        className,
      )}
      style={{ ["--bar-o" as string]: String(barOffset) }}
    >
      <span aria-hidden className="absolute inset-x-0 top-(--bar-top) h-(--bar-h) bg-primary" />
      <Tag id={id} data-keep-leading className="relative px-4 font-bold leading-none text-primary">
        {children}
      </Tag>
    </div>
  );
}
