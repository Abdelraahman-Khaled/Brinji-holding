import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAdminDate } from "@/server/admin-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Jobs" };

const FILTERS = [
  { value: "", label: "All" },
  { value: "PUBLISHED", label: "Open" },
  { value: "DRAFT", label: "Drafts" },
  { value: "CLOSED", label: "Closed" },
] as const;

const STATUS: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  PUBLISHED: { label: "Open", variant: "default" },
  DRAFT: { label: "Draft", variant: "secondary" },
  CLOSED: { label: "Closed", variant: "outline" },
};

export default async function JobsPage({ searchParams }: PageProps<"/admin/jobs">) {
  await requireUser("content");
  const sp = await searchParams;
  const status = sp.status === "PUBLISHED" || sp.status === "DRAFT" || sp.status === "CLOSED" ? sp.status : undefined;
  const jobs = await prisma.job.findMany({
    where: status ? { status } : {},
    orderBy: [{ updatedAt: "desc" }],
    include: {
      translations: { select: { locale: true, title: true, city: true } },
      company: { select: { name: true } },
      _count: { select: { applications: true } },
    },
  });

  return (
    <>
      <PageHeader
        title="Jobs"
        description="Open positions on the Careers page. Applicants upload their CV, which only admins can download."
        actions={
          <Button asChild>
            <Link href="/admin/jobs/new">
              <Plus /> New job
            </Link>
          </Button>
        }
      />
      <nav className="mb-4 flex w-fit border border-black/10 bg-white" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={f.value ? `/admin/jobs?status=${f.value}` : "/admin/jobs"}
            className={cn("px-4 py-2 text-[0.8125rem]", (status ?? "") === f.value ? "bg-teal-dark text-white" : "hover:bg-gray-light")}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {jobs.length === 0 ? (
        <EmptyState title="No jobs here yet" />
      ) : (
        <div className="overflow-x-auto border border-black/5 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Applications</TableHead>
                <TableHead>Published</TableHead>
                <TableHead>Closes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((j) => {
                const en = j.translations.find((t) => t.locale === "en");
                return (
                  <TableRow key={j.id}>
                    <TableCell>
                      <Link href={`/admin/jobs/${j.id}`} className="font-semibold text-teal-dark hover:text-primary">
                        {en?.title ?? "(untitled)"}
                      </Link>
                      <span className="block text-[0.75rem] text-gray-text">{j.refCode}</span>
                    </TableCell>
                    <TableCell>{j.company?.name ?? "Brinji Holding"}</TableCell>
                    <TableCell>{en?.city ?? "-"}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS[j.status].variant}>{STATUS[j.status].label}</Badge>
                    </TableCell>
                    <TableCell>
                      {j._count.applications > 0 ? (
                        <Link href={`/admin/applications?job=${j.id}`} className="text-primary hover:underline">
                          {j._count.applications}
                        </Link>
                      ) : (
                        "0"
                      )}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatAdminDate(j.publishedAt)}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatAdminDate(j.closesAt)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
