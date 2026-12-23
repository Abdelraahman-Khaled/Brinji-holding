import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale, previewSite } from "@/server/admin-data";
import { JobForm } from "../job-form";

export const metadata: Metadata = { title: "Job" };

const emptyT = { slug: "", title: "", city: "", summary: "", descriptionHtml: "", seoTitle: "", seoDescription: "" };

async function nextRefCode() {
  const last = await prisma.job.findMany({ select: { refCode: true }, orderBy: { createdAt: "desc" }, take: 50 });
  const max = last.reduce((m, j) => Math.max(m, Number.parseInt(j.refCode.replace(/\D/g, ""), 10) || 0), 0);
  return `B-${String(max + 1).padStart(6, "0")}`;
}

export default async function JobPage({ params }: PageProps<"/admin/jobs/[id]">) {
  await requireUser("content");
  const { id } = await params;
  const back = { href: "/admin/jobs", label: "Jobs" };
  const [companies, departments, site] = await Promise.all([
    prisma.company.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.department.findMany({ orderBy: { order: "asc" }, include: { translations: { where: { locale: "en" }, select: { name: true } } } }),
    previewSite(),
  ]);
  const companyOptions = companies.map((c) => ({ value: c.id, label: c.name }));
  const departmentOptions = departments.map((d) => ({ value: d.id, label: d.translations[0]?.name ?? d.slug }));

  if (id === "new") {
    return (
      <>
        <PageHeader title="New job" back={back} />
        <JobForm
          id={null}
          site={site}
          companies={companyOptions}
          departments={departmentOptions}
          defaultValues={{
            refCode: await nextRefCode(),
            status: "DRAFT",
            employmentType: "FULL_TIME",
            publishedAt: "",
            closesAt: "",
            companyId: "",
            departmentId: "",
            translations: { en: { ...emptyT }, ar: { ...emptyT } },
          }}
        />
      </>
    );
  }

  const job = await prisma.job.findUnique({ where: { id }, include: { translations: true } });
  if (!job) notFound();
  const t = byLocale(job.translations, ["slug", "title", "city", "summary", "descriptionHtml", "seoTitle", "seoDescription"] as const);
  const json = Object.fromEntries(job.translations.map((tr) => [tr.locale, tr.descriptionJson ? JSON.stringify(tr.descriptionJson) : undefined]));

  return (
    <>
      <PageHeader title={t.en.title || job.refCode} description={job.refCode} back={back} />
      <JobForm
        id={job.id}
        site={site}
        companies={companyOptions}
        departments={departmentOptions}
        publicSlugs={job.status !== "DRAFT" ? { en: t.en.slug, ar: t.ar.slug } : null}
        defaultValues={{
          refCode: job.refCode,
          status: job.status,
          employmentType: job.employmentType,
          publishedAt: job.publishedAt ? job.publishedAt.toISOString().slice(0, 10) : "",
          closesAt: job.closesAt ? job.closesAt.toISOString().slice(0, 10) : "",
          companyId: job.companyId ?? "",
          departmentId: job.departmentId ?? "",
          translations: { en: { ...t.en, descriptionJson: json.en }, ar: { ...t.ar, descriptionJson: json.ar } },
        }}
      />
    </>
  );
}
