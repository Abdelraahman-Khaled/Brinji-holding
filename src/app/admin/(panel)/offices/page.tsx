import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { MoveButtons } from "@/components/admin/controls";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { countryLabel } from "@/server/admin-data";

export const metadata: Metadata = { title: "Offices" };

export default async function OfficesPage() {
  await requireAdmin();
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
        <div className="overflow-x-auto border border-black/5 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Order</TableHead>
                <TableHead>Office</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Phone</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((o, i) => (
                <TableRow key={o.id}>
                  <TableCell>
                    <MoveButtons model="office" id={o.id} isFirst={i === 0} isLast={i === rows.length - 1} />
                  </TableCell>
                  <TableCell>
                    <Link href={`/admin/offices/${o.id}`} className="font-semibold text-teal-dark hover:text-primary">
                      {o.translations[0]?.name ?? countryLabel(o.country)}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-sm text-[0.8125rem] text-gray-text">{o.translations[0]?.address}</TableCell>
                  <TableCell dir="ltr" className="whitespace-nowrap">{o.phone}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
