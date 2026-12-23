import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale } from "@/server/admin-data";
import { OfficeForm } from "../office-form";

export const metadata: Metadata = { title: "Office" };

export default async function OfficePage({ params }: PageProps<"/admin/offices/[id]">) {
  await requireUser("content");
  const { id } = await params;
  const back = { href: "/admin/offices", label: "Offices" };

  if (id === "new") {
    return (
      <>
        <PageHeader title="New office" back={back} />
        <OfficeForm
          id={null}
          defaultValues={{ country: "syria", phone: "", mapQuery: "", translations: { en: { name: "", address: "" }, ar: { name: "", address: "" } } }}
        />
      </>
    );
  }

  const o = await prisma.office.findUnique({ where: { id }, include: { translations: true } });
  if (!o) notFound();
  const translations = byLocale(o.translations, ["name", "address"] as const);
  return (
    <>
      <PageHeader title={translations.en.name || "Office"} back={back} />
      <OfficeForm id={o.id} defaultValues={{ country: o.country, phone: o.phone, mapQuery: o.mapQuery, translations }} />
    </>
  );
}
