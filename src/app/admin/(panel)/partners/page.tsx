import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { MoveButtons } from "@/components/admin/controls";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { countryLabel } from "@/server/admin-data";

export const metadata: Metadata = { title: "Partners" };

export default async function PartnersPage() {
  await requireAdmin();
  const rows = await prisma.partner.findMany({
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    include: { logo: { select: { path: true } }, companies: { select: { name: true } } },
  });

  return (
    <>
      <PageHeader
        title="Partners"
        description="Brands listed on the Partners page."
        actions={
          <Button asChild>
            <Link href="/admin/partners/new">
              <Plus /> New partner
            </Link>
          </Button>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="No partners yet" />
      ) : (
        <div className="overflow-x-auto border border-black/5 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Order</TableHead>
                <TableHead className="w-24">Logo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Countries</TableHead>
                <TableHead>Works with</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((p, i) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <MoveButtons model="partner" id={p.id} isFirst={i === 0} isLast={i === rows.length - 1} />
                  </TableCell>
                  <TableCell>
                    <div className="relative h-10 w-16">
                      {p.logo ? <Image src={p.logo.path} alt="" fill sizes="64px" className="object-contain" /> : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Link href={`/admin/partners/${p.id}`} className="font-semibold text-teal-dark hover:text-primary">
                      {p.name}
                    </Link>
                  </TableCell>
                  <TableCell className="space-x-1">
                    {p.countries.map((c) => (
                      <Badge key={c} variant="outline">{countryLabel(c)}</Badge>
                    ))}
                  </TableCell>
                  <TableCell className="text-[0.8125rem] text-gray-text">{p.companies.map((c) => c.name).join(", ") || "-"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
