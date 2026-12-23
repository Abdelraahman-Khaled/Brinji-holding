import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale, toMediaItem } from "@/server/admin-data";
import { PartnerForm } from "../partner-form";

export const metadata: Metadata = { title: "Edit partner" };

export default async function EditPartnerPage({ params }: PageProps<"/admin/partners/[id]">) {
  await requireUser("content");
  const { id } = await params;
  const [p, companies] = await Promise.all([
    prisma.partner.findUnique({
      where: { id },
      include: {
        translations: true,
        companies: { select: { id: true } },
        logo: { select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true } },
      },
    }),
    prisma.company.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <PageHeader title={p.name} back={{ href: "/admin/partners", label: "Partners" }} />
      <PartnerForm
        id={p.id}
        logo={toMediaItem(p.logo)}
        companies={companies.map((c) => ({ value: c.id, label: c.name }))}
        defaultValues={{
          slug: p.slug,
          name: p.name,
          website: p.website,
          countries: p.countries,
          companyIds: p.companies.map((c) => c.id),
          logoId: p.logoId ?? "",
          translations: byLocale(p.translations, ["description"] as const),
        }}
      />
    </>
  );
}
