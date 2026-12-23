import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { SortableTable } from "@/components/admin/sortable-table";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Departments" };

export default async function DepartmentsPage() {
  await requireUser("content");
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
        <SortableTable
          key={rows.map((d) => `${d.id}:${d.order}`).join()}
          model="department"
          headers={[{ label: "English" }, { label: "Arabic" }, { label: "Slug" }]}
          rows={rows.map((d) => {
            const en = d.translations.find((t) => t.locale === "en")?.name ?? d.slug;
            return {
              id: d.id,
              label: en,
              cells: [
                <Link key="en" href={`/admin/departments/${d.id}`} className="font-semibold text-teal-dark hover:text-primary">
                  {en}
                </Link>,
                <span key="ar" dir="rtl" className="block text-start">
                  {d.translations.find((t) => t.locale === "ar")?.name ?? ""}
                </span>,
                <span key="slug" className="text-[0.8125rem] text-gray-text">
                  {d.slug}
                </span>,
              ],
            };
          })}
        />
      )}
    </>
  );
}
