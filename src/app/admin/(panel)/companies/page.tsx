import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { MoveButtons } from "@/components/admin/controls";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { countryLabel } from "@/server/admin-data";

export const metadata: Metadata = { title: "Companies" };

export default async function CompaniesPage() {
  await requireAdmin();
  const rows = await prisma.company.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { logo: { select: { path: true } }, translations: { where: { locale: "en" }, select: { activity: true } } },
  });

  return (
    <>
      <PageHeader
        title="Companies"
        description="The group companies shown on Home, Our Businesses and in the filters. Order here = order on the site."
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
        <div className="overflow-x-auto border border-black/5 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Order</TableHead>
                <TableHead className="w-24">Logo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Activity</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Filter</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c, i) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <MoveButtons model="company" id={c.id} isFirst={i === 0} isLast={i === rows.length - 1} />
                  </TableCell>
                  <TableCell>
                    <div className="relative h-10 w-16">
                      {c.logo ? <Image src={c.logo.path} alt="" fill sizes="64px" className="object-contain" /> : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link href={`/admin/companies/${c.id}`} className="font-semibold text-teal-dark hover:text-primary">
                      {c.name}
                    </Link>
                    <span className="block text-[0.75rem] text-gray-text">/{c.slug}</span>
                  </TableCell>
                  <TableCell>{c.translations[0]?.activity ?? "-"}</TableCell>
                  <TableCell>{countryLabel(c.country)}</TableCell>
                  <TableCell>{c.filterLabel}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
