import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { PartnerForm } from "../partner-form";

export const metadata: Metadata = { title: "New partner" };

export default async function NewPartnerPage() {
  await requireUser("content");
  const companies = await prisma.company.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader title="New partner" back={{ href: "/admin/partners", label: "Partners" }} />
      <PartnerForm
        id={null}
        logo={null}
        companies={companies.map((c) => ({ value: c.id, label: c.name }))}
        defaultValues={{
          slug: "",
          name: "",
          website: "",
          countries: [],
          companyIds: [],
          logoId: "",
          translations: { en: { description: "" }, ar: { description: "" } },
        }}
      />
    </>
  );
}
