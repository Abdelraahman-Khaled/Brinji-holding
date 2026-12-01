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

/** Move a row one place up or down, renumbering the list 1..n. */
export async function moveRow(model: Orderable, id: string, direction: "up" | "down") {
  const rows = await delegate(model).findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: { id: true, order: true },
  });
  const index = rows.findIndex((r) => r.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= rows.length) return;
  const ids = rows.map((r) => r.id);
  [ids[index], ids[target]] = [ids[target], ids[index]];
  await prisma.$transaction(ids.map((rowId, i) => delegate(model).update({ where: { id: rowId }, data: { order: i + 1 } })));
}

export async function nextOrder(model: Orderable) {
  const { _max } = await delegate(model).aggregate({ _max: { order: true } });
  return (_max.order ?? 0) + 1;
}
