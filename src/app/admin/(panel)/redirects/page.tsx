import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { listSitePages } from "@/server/site-pages";
import { RedirectsTable } from "./redirects-table";

export const metadata: Metadata = { title: "Redirects" };

export default async function RedirectsPage() {
  await requireUser("admin");
  const [redirects, pages] = await Promise.all([
    prisma.redirect.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, source: true, destination: true, statusCode: true, enabled: true, note: true },
    }),
    listSitePages(),
  ]);
  return (
    <>
      <PageHeader title="Redirects" description="Send visitors and Google from one address to another, for example when a page has moved or was deleted." />
      <RedirectsTable redirects={redirects} pages={pages} />
    </>
  );
}
