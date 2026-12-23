import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { SortableTable } from "@/components/admin/sortable-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { countryLabel } from "@/server/admin-data";

export const metadata: Metadata = { title: "Partners" };

export default async function PartnersPage() {
  await requireUser("content");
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
        <SortableTable
          key={rows.map((p) => `${p.id}:${p.order}`).join()}
          model="partner"
          headers={[{ label: "Logo", className: "w-24" }, { label: "Name" }, { label: "Countries" }, { label: "Works with" }]}
          rows={rows.map((p) => ({
            id: p.id,
            label: p.name,
            cells: [
              <div key="logo" className="relative h-10 w-16">
                {p.logo ? <Image src={p.logo.path} alt="" fill sizes="64px" className="object-contain" /> : null}
              </div>,
              <Link key="name" href={`/admin/partners/${p.id}`} className="font-semibold text-teal-dark hover:text-primary">
                {p.name}
              </Link>,
              <div key="countries" className="flex flex-wrap gap-1">
                {p.countries.map((c) => (
                  <Badge key={c} variant="outline">
                    {countryLabel(c)}
                  </Badge>
                ))}
              </div>,
              <span key="with" className="text-[0.8125rem] text-gray-text">
                {p.companies.map((c) => c.name).join(", ") || "-"}
              </span>,
            ],
          }))}
        />
      )}
    </>
  );
}
