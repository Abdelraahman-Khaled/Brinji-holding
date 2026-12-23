import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale, toMediaItem } from "@/server/admin-data";
import { CompanyForm } from "../company-form";

export const metadata: Metadata = { title: "Edit company" };

export default async function EditCompanyPage({ params }: PageProps<"/admin/companies/[id]">) {
  await requireUser("content");
  const { id } = await params;
  const c = await prisma.company.findUnique({
    where: { id },
    include: { translations: true, logo: { select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true } } },
  });
  if (!c) notFound();
  return (
    <>
      <PageHeader title={c.name} back={{ href: "/admin/companies", label: "Companies" }} />
      <CompanyForm
        id={c.id}
        logo={toMediaItem(c.logo)}
        defaultValues={{
          slug: c.slug,
          name: c.name,
          country: c.country,
          filterLabel: c.filterLabel,
          website: c.website ?? "",
          logoId: c.logoId ?? "",
          translations: byLocale(c.translations, ["activity", "location", "headline", "description"] as const),
        }}
      />
    </>
  );
}
