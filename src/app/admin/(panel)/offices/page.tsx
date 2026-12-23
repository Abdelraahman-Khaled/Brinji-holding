import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { SortableTable } from "@/components/admin/sortable-table";
import { Button } from "@/components/ui/button";
import { countryLabel } from "@/server/admin-data";

export const metadata: Metadata = { title: "Offices" };

export default async function OfficesPage() {
  await requireUser("content");
  const rows = await prisma.office.findMany({
    orderBy: [{ order: "asc" }],
    include: { translations: { where: { locale: "en" }, select: { name: true, address: true } } },
  });
  return (
    <>
      <PageHeader
        title="Offices"
        description="Addresses, phones and maps on the Contact page."
        actions={
          <Button asChild>
            <Link href="/admin/offices/new">
              <Plus /> New office
            </Link>
          </Button>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No offices yet" />
      ) : (
        <SortableTable
          key={rows.map((o) => `${o.id}:${o.order}`).join()}
          model="office"
          headers={[{ label: "Office" }, { label: "Address" }, { label: "Phone" }]}
          rows={rows.map((o) => {
            const name = o.translations[0]?.name ?? countryLabel(o.country);
            return {
              id: o.id,
              label: name,
              cells: [
                <Link key="name" href={`/admin/offices/${o.id}`} className="font-semibold text-teal-dark hover:text-primary">
                  {name}
                </Link>,
                <span key="address" className="block max-w-sm text-[0.8125rem] text-gray-text">
                  {o.translations[0]?.address}
                </span>,
                <span key="phone" dir="ltr" className="whitespace-nowrap">
                  {o.phone}
                </span>,
              ],
            };
          })}
        />
      )}
    </>
  );
}
