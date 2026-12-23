import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { SortableTable } from "@/components/admin/sortable-table";
import { Button } from "@/components/ui/button";
import { countryLabel } from "@/server/admin-data";

export const metadata: Metadata = { title: "Companies" };

export default async function CompaniesPage() {
  await requireUser("content");
  const rows = await prisma.company.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { logo: { select: { path: true } }, translations: { where: { locale: "en" }, select: { activity: true } } },
  });

  return (
    <>
      <PageHeader
        title="Companies"
        description="This order is used on Our Businesses and in the filters. The Home carousel has its own order (Site content → Home)."
        actions={
          <Button asChild>
            <Link href="/admin/companies/new">
              <Plus /> New company
            </Link>
          </Button>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No companies yet" />
      ) : (
        <SortableTable
          key={rows.map((c) => `${c.id}:${c.order}`).join()}
          model="company"
          headers={[{ label: "Logo", className: "w-24" }, { label: "Name" }, { label: "Activity" }, { label: "Country" }, { label: "Filter" }]}
          rows={rows.map((c) => ({
            id: c.id,
            label: c.name,
            cells: [
              <div key="logo" className="relative h-10 w-16">
                {c.logo ? <Image src={c.logo.path} alt="" fill sizes="64px" className="object-contain" /> : null}
              </div>,
              <div key="name">
                <Link href={`/admin/companies/${c.id}`} className="font-semibold text-teal-dark hover:text-primary">
                  {c.name}
                </Link>
                <span className="block text-[0.75rem] text-gray-text">/{c.slug}</span>
              </div>,
              c.translations[0]?.activity ?? "-",
              countryLabel(c.country),
              c.filterLabel,
            ],
          }))}
        />
      )}
    </>
  );
}
