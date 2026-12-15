import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

type Orderable = "company" | "partner" | "timelineEvent" | "office" | "department";

// These delegates share the same shape for the calls below; keep the loose typing local.
type OrderDelegate = {
  findMany(args: object): Promise<{ id: string; order: number }[]>;
  update(args: object): Prisma.PrismaPromise<unknown>;
  aggregate(args: object): Promise<{ _max: { order: number | null } }>;
};

const delegate = (model: Orderable) => prisma[model] as unknown as OrderDelegate;

/** Save a whole new order (drag and drop). `ids` must be exactly the current rows. */
export async function setOrder(model: Orderable, ids: string[]) {
  const rows = await delegate(model).findMany({ select: { id: true, order: true } });
  const known = new Set(rows.map((r) => r.id));
  if (ids.length !== rows.length || new Set(ids).size !== ids.length || !ids.every((id) => known.has(id))) return false;
  await prisma.$transaction(ids.map((rowId, i) => delegate(model).update({ where: { id: rowId }, data: { order: i + 1 } })));
  return true;
}

export async function nextOrder(model: Orderable) {
  const { _max } = await delegate(model).aggregate({ _max: { order: true } });
  return (_max.order ?? 0) + 1;
}
