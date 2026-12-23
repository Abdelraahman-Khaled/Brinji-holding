import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale } from "@/server/admin-data";
import { TimelineForm } from "../timeline-form";

export const metadata: Metadata = { title: "Milestone" };

export default async function TimelineEventPage({ params }: PageProps<"/admin/timeline/[id]">) {
  await requireUser("content");
  const { id } = await params;
  const back = { href: "/admin/timeline", label: "Timeline" };

  if (id === "new") {
    return (
      <>
        <PageHeader title="New milestone" back={back} />
        <TimelineForm
          id={null}
          defaultValues={{ year: new Date().getFullYear(), inHero: false, translations: { en: { title: "", description: "" }, ar: { title: "", description: "" } } }}
        />
      </>
    );
  }

  const e = await prisma.timelineEvent.findUnique({ where: { id }, include: { translations: true } });
  if (!e) notFound();
  const translations = byLocale(e.translations, ["title", "description"] as const);
  return (
    <>
      <PageHeader title={`${e.year} · ${translations.en.title}`} back={back} />
      <TimelineForm id={e.id} defaultValues={{ year: e.year, inHero: e.inHero, translations }} />
    </>
  );
}
