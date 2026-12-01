import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { MoveButtons } from "@/components/admin/controls";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const metadata: Metadata = { title: "Timeline" };

export default async function TimelinePage() {
  await requireAdmin();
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
        <div className="overflow-x-auto border border-black/5 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Order</TableHead>
                <TableHead className="w-20">Year</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Hero</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e, i) => (
                <TableRow key={e.id}>
                  <TableCell>
                    <MoveButtons model="timelineEvent" id={e.id} isFirst={i === 0} isLast={i === rows.length - 1} />
                  </TableCell>
                  <TableCell className="font-bold text-primary">{e.year}</TableCell>
                  <TableCell>
                    <Link href={`/admin/timeline/${e.id}`} className="font-semibold text-teal-dark hover:text-primary">
                      {e.translations.find((t) => t.locale === "en")?.title ?? "-"}
                    </Link>
                    <span dir="rtl" className="block text-[0.8125rem] text-gray-text">{e.translations.find((t) => t.locale === "ar")?.title ?? ""}</span>
                  </TableCell>
                  <TableCell>{e.inHero ? <Badge>Hero tile</Badge> : null}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
