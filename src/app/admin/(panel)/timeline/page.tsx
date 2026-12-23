import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { SortableTable } from "@/components/admin/sortable-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Timeline" };

export default async function TimelinePage() {
  await requireUser("content");
  const rows = await prisma.timelineEvent.findMany({
    orderBy: [{ order: "asc" }, { year: "asc" }],
    include: { translations: { select: { locale: true, title: true } } },
  });
  return (
    <>
      <PageHeader
        title="Timeline"
        description="Milestones on The Holding page; the ones marked “hero” also appear at the top of Home and Our Businesses."
        actions={
          <Button asChild>
            <Link href="/admin/timeline/new">
              <Plus /> New milestone
            </Link>
          </Button>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No milestones yet" />
      ) : (
        <SortableTable
          key={rows.map((e) => `${e.id}:${e.order}`).join()}
          model="timelineEvent"
          headers={[{ label: "Year", className: "w-20" }, { label: "Title" }, { label: "Hero" }]}
          rows={rows.map((e) => {
            const en = e.translations.find((t) => t.locale === "en")?.title ?? "-";
            return {
              id: e.id,
              label: `${e.year} ${en}`,
              cells: [
                <span key="y" className="font-bold text-primary">{e.year}</span>,
                <div key="t">
                  <Link href={`/admin/timeline/${e.id}`} className="font-semibold text-teal-dark hover:text-primary">
                    {en}
                  </Link>
                  <span dir="rtl" className="block text-[0.8125rem] text-gray-text">{e.translations.find((t) => t.locale === "ar")?.title ?? ""}</span>
                </div>,
                e.inHero ? <Badge key="h">Hero tile</Badge> : null,
              ],
            };
          })}
        />
      )}
    </>
  );
}
