import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/format";
import { ApplicationActions } from "./application-actions";

export const metadata: Metadata = { title: "Applications" };

export default async function ApplicationsPage({ searchParams }: PageProps<"/admin/applications">) {
  await requireUser("inbox");
  const sp = await searchParams;
  const jobId = typeof sp.job === "string" ? sp.job : undefined;
  const unreadOnly = sp.filter === "unread";

  const [apps, jobs] = await Promise.all([
    prisma.jobApplication.findMany({
      where: { ...(jobId ? { jobId } : {}), ...(unreadOnly ? { readAt: null } : {}) },
      orderBy: { createdAt: "desc" },
      take: 300,
      include: { job: { select: { id: true, refCode: true } } },
    }),
    prisma.job.findMany({
      where: { applications: { some: {} } },
      select: { id: true, refCode: true, translations: { where: { locale: "en" }, select: { title: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Damascus" });
  const filterHref = (next: { job?: string; unread?: boolean }) => {
    const q = new URLSearchParams();
    if (next.job) q.set("job", next.job);
    if (next.unread) q.set("filter", "unread");
    const s = q.toString();
    return s ? `/admin/applications?${s}` : "/admin/applications";
  };

  return (
    <>
      <PageHeader title="Applications" description="CVs are stored privately and can only be downloaded here while signed in." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <nav className="flex border border-black/10 bg-white" aria-label="Read state">
          <Link href={filterHref({ job: jobId })} className={cn("px-4 py-2 text-[0.8125rem]", !unreadOnly ? "bg-teal-dark text-white" : "hover:bg-gray-light")}>All</Link>
          <Link href={filterHref({ job: jobId, unread: true })} className={cn("px-4 py-2 text-[0.8125rem]", unreadOnly ? "bg-teal-dark text-white" : "hover:bg-gray-light")}>Unread</Link>
        </nav>
        {jobs.length > 0 ? (
          <div className="flex flex-wrap gap-2 text-[0.8125rem]">
            <Link href={filterHref({ unread: unreadOnly })} className={cn("border px-3 py-1.5", !jobId ? "border-primary text-primary" : "border-black/10 bg-white")}>
              All jobs
            </Link>
            {jobs.map((j) => (
              <Link
                key={j.id}
                href={filterHref({ job: j.id, unread: unreadOnly })}
                className={cn("border px-3 py-1.5", jobId === j.id ? "border-primary text-primary" : "border-black/10 bg-white")}
              >
                {j.translations[0]?.title ?? j.refCode} · {j.refCode}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      {apps.length === 0 ? (
        <EmptyState title="No applications yet" />
      ) : (
        <ul className="space-y-3">
          {apps.map((a) => (
            <li key={a.id} className={cn("border border-black/5 bg-white p-5", !a.readAt && "border-s-4 border-s-primary")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-teal-dark">
                    {a.fullName} {!a.readAt ? <Badge className="ms-2">New</Badge> : null}
                  </p>
                  <p className="text-[0.8125rem] text-gray-text">
                    <a href={`mailto:${a.email}`} className="text-primary hover:underline">{a.email}</a>
                    {" · "}
                    <a href={`tel:${a.phone.replace(/\s/g, "")}`} dir="ltr">{a.phone}</a>
                  </p>
                </div>
                <div className="text-end text-[0.75rem] text-gray-text">
                  <p>{fmt.format(a.createdAt)}</p>
                  <p>
                    {a.job ? (
                      <Link href={`/admin/jobs/${a.job.id}`} className="text-primary hover:underline">{a.jobLabel}</Link>
                    ) : (
                      <span>{a.jobLabel} (deleted)</span>
                    )}{" "}
                    · {a.locale.toUpperCase()}
                  </p>
                </div>
              </div>
              {a.message ? <p dir="auto" className="mt-3 whitespace-pre-line text-[0.875rem] text-[#3a3a3a]">{a.message}</p> : null}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-[0.8125rem] text-gray-text">
                  <FileText className="size-4 text-primary" aria-hidden />
                  <span dir="auto">{a.cvName}</span> · {formatBytes(a.cvSize)}
                </span>
                <ApplicationActions id={a.id} read={!!a.readAt} cvName={a.cvName} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
