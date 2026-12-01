import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { MoveButtons } from "@/components/admin/controls";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const metadata: Metadata = { title: "Departments" };

export default async function DepartmentsPage() {
  await requireAdmin();
  const rows = await prisma.department.findMany({
    orderBy: [{ order: "asc" }],
    include: { translations: { select: { locale: true, name: true } } },
  });
  return (
    <>
      <PageHeader
        title="Departments"
        description="Shown on the Careers page."
        actions={
          <Button asChild>
            <Link href="/admin/departments/new">
              <Plus /> New department
            </Link>
          </Button>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No departments yet" />
      ) : (
        <div className="overflow-x-auto border border-black/5 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Order</TableHead>
                <TableHead>English</TableHead>
                <TableHead>Arabic</TableHead>
                <TableHead>Slug</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((d, i) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <MoveButtons model="department" id={d.id} isFirst={i === 0} isLast={i === rows.length - 1} />
                  </TableCell>
                  <TableCell>
                    <Link href={`/admin/departments/${d.id}`} className="font-semibold text-teal-dark hover:text-primary">
                      {d.translations.find((t) => t.locale === "en")?.name ?? d.slug}
                    </Link>
                  </TableCell>
                  <TableCell dir="rtl" className="text-start">{d.translations.find((t) => t.locale === "ar")?.name ?? ""}</TableCell>
                  <TableCell className="text-[0.8125rem] text-gray-text">{d.slug}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
