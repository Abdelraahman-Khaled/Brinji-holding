import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale } from "@/server/admin-data";
import { DepartmentForm } from "../department-form";

export const metadata: Metadata = { title: "Department" };

export default async function DepartmentPage({ params }: PageProps<"/admin/departments/[id]">) {
  await requireUser("content");
  const { id } = await params;
  const back = { href: "/admin/departments", label: "Departments" };

  if (id === "new") {
    return (
      <>
        <PageHeader title="New department" back={back} />
        <DepartmentForm id={null} defaultValues={{ slug: "", translations: { en: { name: "" }, ar: { name: "" } } }} />
      </>
    );
  }

  const d = await prisma.department.findUnique({ where: { id }, include: { translations: true } });
  if (!d) notFound();
  const translations = byLocale(d.translations, ["name"] as const);
  return (
    <>
      <PageHeader title={translations.en.name || d.slug} back={back} />
      <DepartmentForm id={d.id} defaultValues={{ slug: d.slug, translations }} />
    </>
  );
}
