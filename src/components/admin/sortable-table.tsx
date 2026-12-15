"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { reorderItems } from "@/server/actions/directory";

export interface SortableRow {
  id: string;
  /** Read out while dragging with the keyboard */
  label: string;
  cells: React.ReactNode[];
}

const vertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });

/**
 * A table whose rows are reordered by dragging the handle (mouse, touch, or keyboard:
 * focus the handle, Space to pick up, arrows to move, Space to drop). Saves on drop.
 */
export function SortableTable({
  model,
  headers,
  rows: initialRows,
}: {
  model: Parameters<typeof reorderItems>[0];
  headers: { label: string; className?: string }[];
  rows: SortableRow[];
}) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [pending, start] = useTransition();
  const dndId = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const before = rows;
    const next = arrayMove(
      rows,
      rows.findIndex((r) => r.id === active.id),
      rows.findIndex((r) => r.id === over.id),
    );
    setRows(next);
    start(async () => {
      const res = await reorderItems(
        model,
        next.map((r) => r.id),
      );
      if (res.ok) toast.success(res.message ?? "Order saved.");
      else {
        setRows(before);
        toast.error(res.error);
      }
      router.refresh();
    });
  };

  const labelOf = (id: unknown) => rows.find((r) => r.id === id)?.label ?? "item";
  const positionOf = (id: unknown) => rows.findIndex((r) => r.id === id) + 1;

  return (
    <div className="overflow-x-auto border border-black/5 bg-white">
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[vertical]}
        onDragEnd={onDragEnd}
        accessibility={{
          screenReaderInstructions: { draggable: "Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel." },
          announcements: {
            onDragStart: ({ active }) => `Picked up ${labelOf(active.id)}.`,
            onDragOver: ({ active, over }) => (over ? `${labelOf(active.id)} moved to position ${positionOf(over.id)}.` : ""),
            onDragEnd: ({ active, over }) => (over ? `${labelOf(active.id)} dropped at position ${positionOf(over.id)}.` : "Dropped."),
            onDragCancel: ({ active }) => `Cancelled. ${labelOf(active.id)} was not moved.`,
          },
        }}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">
                <span className="inline-flex items-center gap-1.5">
                  Order {pending ? <Loader2 className="size-3.5 animate-spin text-gray-text" aria-label="Saving" /> : null}
                </span>
              </TableHead>
              {headers.map((h) => (
                <TableHead key={h.label} className={h.className}>
                  {h.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <SortableContext items={rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
              {rows.map((row, i) => (
                <SortableTableRow key={row.id} row={row} index={i} />
              ))}
            </SortableContext>
          </TableBody>
        </Table>
      </DndContext>
      <p className="border-t border-black/5 px-4 py-2 text-[0.75rem] text-gray-text">
        Drag a row by its handle <GripVertical className="inline size-3.5 align-[-2px]" aria-hidden /> to change the order. It saves on drop.
      </p>
    </div>
  );
}

function SortableTableRow({ row, index }: { row: SortableRow; index: number }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: row.id });
  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("bg-white", isDragging && "relative z-10 shadow-[0_8px_24px_rgb(0_0_0/0.14)] ring-1 ring-primary/40 hover:bg-white")}
    >
      <TableCell>
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder: ${row.label}`}
          className={cn(
            "flex touch-none items-center gap-1 px-1 py-1.5 text-gray-text outline-none hover:text-teal-dark focus-visible:ring-2 focus-visible:ring-primary",
            isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          <GripVertical className="size-4" aria-hidden />
          <span className="min-w-4 text-[0.75rem] tabular-nums">{index + 1}</span>
        </button>
      </TableCell>
      {row.cells.map((cell, i) => (
        <TableCell key={i}>{cell}</TableCell>
      ))}
    </TableRow>
  );
}
