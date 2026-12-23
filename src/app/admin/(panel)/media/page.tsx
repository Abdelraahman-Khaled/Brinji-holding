import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { mediaUsage } from "@/server/media-usage";
import { MediaGrid } from "./media-grid";

export const metadata: Metadata = { title: "Media library" };

export default async function MediaPage() {
  await requireUser("mediaLibrary");
  const [rows, usage] = await Promise.all([prisma.media.findMany({ orderBy: { createdAt: "desc" }, take: 500 }), mediaUsage()]);
  const items = rows.map((m) => ({
    id: m.id,
    path: m.path,
    width: m.width,
    height: m.height,
    altEn: m.altEn,
    altAr: m.altAr,
    sizeBytes: m.sizeBytes,
    createdAt: m.createdAt.toISOString(),
    usedIn: usage.get(m.id) ?? [],
  }));
  return (
    <>
      <PageHeader title="Media library" description={`${items.length} image${items.length === 1 ? "" : "s"}. Only the file path is stored in the database; files live in the uploads volume.`} />
      <MediaGrid items={items} />
    </>
  );
}
