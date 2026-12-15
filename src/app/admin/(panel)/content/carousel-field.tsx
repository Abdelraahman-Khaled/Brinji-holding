"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent, type Modifier } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ExternalLink, GripVertical, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useId } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { CAROUSEL_DEFAULT_SECONDS, CAROUSEL_MAX_SECONDS, CAROUSEL_MIN_SECONDS, type CarouselItem } from "@/content/carousel";

export interface CarouselCompany {
  id: string;
  name: string;
  logo: string | null;
  /** English activity line, shown next to the logo on the site */
  activity: string;
}

type Form = { carousel: { items: CarouselItem[]; seconds: number } };

const vertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });

/** Home → Companies carousel: which companies, their order (drag and drop), and the speed. Saved with the page. */
export function CarouselField({ companies }: { companies: CarouselCompany[] }) {
  const { control, setValue, register, formState } = useFormContext<Form>();
  const items = useWatch({ control, name: "carousel.items" }) ?? [];
  const seconds = useWatch({ control, name: "carousel.seconds" });
  const byId = new Map(companies.map((c) => [c.id, c]));
  const shown = items.filter((i) => i.show);
  const dndId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const secondsError = formState.errors.carousel?.seconds?.message;

  const update = (next: CarouselItem[]) => setValue("carousel.items", next, { shouldDirty: true });
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    update(
      arrayMove(
        items,
        items.findIndex((i) => i.id === active.id),
        items.findIndex((i) => i.id === over.id),
      ),
    );
  };
  const nameOf = (id: unknown) => byId.get(String(id))?.name ?? "company";
  const first = shown[0] && byId.get(shown[0].id);
  const above = shown.length > 2 ? byId.get(shown[shown.length - 1].id) : undefined;
  const below = shown.length > 1 ? byId.get(shown[1].id) : undefined;

  return (
    <div className="space-y-5 px-5 py-4">
      <div>
        <p className="text-[0.875rem] font-semibold text-teal-dark">Companies in the carousel</p>
        <p className="mt-0.5 text-[0.75rem] text-gray-text">
          Drag <GripVertical className="inline size-3.5 align-[-2px]" aria-hidden /> to change the order and use the switch to show or hide a company. The logo,
          activity line and website link come from{" "}
          <Link href="/admin/companies" className="font-semibold text-primary underline-offset-2 hover:underline">
            Companies
          </Link>
          .
        </p>
      </div>

      {first ? (
        <p className="border-s-[3px] border-primary bg-primary/[0.06] px-3 py-2 text-[0.75rem] text-teal-dark">
          When the page opens: <strong>{first.name}</strong> is in the middle
          {above ? (
            <>
              , <strong>{above.name}</strong> above
            </>
          ) : null}
          {below ? (
            <>
              , <strong>{below.name}</strong> below
            </>
          ) : null}
          . It then moves down the list every {Number(seconds) || CAROUSEL_DEFAULT_SECONDS} seconds.
        </p>
      ) : (
        <p className="border-s-[3px] border-amber-500 bg-amber-50 px-3 py-2 text-[0.75rem] text-amber-800">No company is shown, so the carousel is hidden on the website.</p>
      )}

      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[vertical]}
        onDragEnd={onDragEnd}
        accessibility={{
          screenReaderInstructions: { draggable: "Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel." },
          announcements: {
            onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}.`,
            onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} moved to position ${items.findIndex((i) => i.id === over.id) + 1}.` : ""),
            onDragEnd: ({ active, over }) => (over ? `${nameOf(active.id)} dropped at position ${items.findIndex((i) => i.id === over.id) + 1}.` : "Dropped."),
            onDragCancel: ({ active }) => `Cancelled. ${nameOf(active.id)} was not moved.`,
          },
        }}
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <ol className="divide-y divide-black/5 border border-black/10">
            {items.map((item) => {
              const c = byId.get(item.id);
              if (!c) return null;
              const position = shown.findIndex((s) => s.id === item.id);
              return (
                <CompanyRow
                  key={item.id}
                  company={c}
                  item={item}
                  position={position}
                  onToggle={(show) => update(items.map((i) => (i.id === item.id ? { ...i, show } : i)))}
                />
              );
            })}
          </ol>
        </SortableContext>
      </DndContext>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 border-t border-black/5 pt-4">
        <label className="block">
          <span className="block text-[0.875rem] font-semibold text-teal-dark">Time on each company</span>
          <span className="mt-0.5 block text-[0.75rem] text-gray-text">
            Seconds before the next company moves to the middle ({CAROUSEL_MIN_SECONDS} to {CAROUSEL_MAX_SECONDS}).
          </span>
          <span className="mt-2 flex items-center gap-2">
            <Input
              type="number"
              inputMode="decimal"
              step={0.5}
              min={CAROUSEL_MIN_SECONDS}
              max={CAROUSEL_MAX_SECONDS}
              className="w-24 bg-white"
              aria-invalid={!!secondsError}
              {...register("carousel.seconds", {
                valueAsNumber: true,
                validate: (v) =>
                  (Number.isFinite(v) && v >= CAROUSEL_MIN_SECONDS && v <= CAROUSEL_MAX_SECONDS) ||
                  `Enter ${CAROUSEL_MIN_SECONDS} to ${CAROUSEL_MAX_SECONDS} seconds`,
              })}
            />
            <span className="text-[0.8125rem] text-gray-text">seconds</span>
          </span>
          {secondsError ? <span className="mt-1 block text-[0.75rem] text-destructive">{secondsError}</span> : null}
        </label>
        {Number(seconds) !== CAROUSEL_DEFAULT_SECONDS ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-gray-text"
            onClick={() => setValue("carousel.seconds", CAROUSEL_DEFAULT_SECONDS, { shouldDirty: true, shouldValidate: true })}
          >
            <RotateCcw /> Original speed ({CAROUSEL_DEFAULT_SECONDS}s)
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function CompanyRow({
  company,
  item,
  position,
  onToggle,
}: {
  company: CarouselCompany;
  item: CarouselItem;
  /** Place among the shown companies (-1 when hidden) */
  position: number;
  onToggle: (show: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  const switchId = `carousel-show-${item.id}`;
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "flex items-center gap-3 bg-white px-2 py-2 sm:px-3",
        isDragging && "relative z-10 shadow-[0_8px_24px_rgb(0_0_0/0.14)] ring-1 ring-primary/40",
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder: ${company.name}`}
        className={cn(
          "flex touch-none items-center self-stretch px-1 text-gray-text outline-none hover:text-teal-dark focus-visible:ring-2 focus-visible:ring-primary",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        <GripVertical className="size-4" aria-hidden />
      </button>
      <span className="w-6 shrink-0 text-center text-[0.75rem] text-gray-text tabular-nums">{position >= 0 ? position + 1 : "–"}</span>
      <span className={cn("flex h-12 w-24 shrink-0 items-center justify-center bg-gray-light p-1.5", !item.show && "opacity-40")}>
        {company.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={company.logo} alt="" className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="text-[0.625rem] text-gray-text">No logo</span>
        )}
      </span>
      <span className={cn("min-w-0 flex-1", !item.show && "opacity-50")}>
        <span className="flex items-center gap-2">
          <span className="truncate text-[0.875rem] font-semibold text-teal-dark">{company.name}</span>
          {position === 0 ? (
            <Badge variant="secondary" className="font-normal">
              Starts in the middle
            </Badge>
          ) : null}
        </span>
        <span className="block truncate text-[0.75rem] text-gray-text">{company.activity || "No activity line yet"}</span>
      </span>
      <Button asChild variant="ghost" size="icon-sm" className="text-gray-text">
        <Link href={`/admin/companies/${company.id}`} aria-label={`Edit ${company.name}`} title="Edit company (logo, activity, website)">
          <ExternalLink />
        </Link>
      </Button>
      <label htmlFor={switchId} className="flex shrink-0 items-center gap-2 text-[0.75rem] text-gray-text">
        <span className="hidden w-12 text-end sm:inline">{item.show ? "Shown" : "Hidden"}</span>
        <Switch id={switchId} checked={item.show} onCheckedChange={onToggle} aria-label={`Show ${company.name} in the carousel`} />
      </label>
    </li>
  );
}
