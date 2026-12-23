import type { Metadata } from "next";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { loadSiteMeta } from "@/lib/data";
import { SITE_URL } from "@/lib/site";
import { SeoTable } from "./seo-table";

export const metadata: Metadata = { title: "SEO & Tracking" };

export default async function SeoPage() {
  await requireUser("admin");
  const meta = await loadSiteMeta();
  return (
    <>
      <PageHeader
        title="SEO & Tracking"
        description="Site-wide tags and search-engine defaults. Each value can apply to all languages, or be set per language."
      />
      <SeoTable meta={meta} envSiteUrl={SITE_URL} />
    </>
  );
}
