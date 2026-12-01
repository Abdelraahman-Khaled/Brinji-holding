import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { MediaGrid } from "./media-grid";

export const metadata: Metadata = { title: "Media library" };

export default async function MediaPage() {
  await requireAdmin();
  const rows = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    include: { _count: { select: { companyLogos: true, partnerLogos: true, postCovers: true, postOgImages: true, contentBlocks: true } } },
  });
  const items = rows.map((m) => ({
    id: m.id,
    path: m.path,
    width: m.width,
    height: m.height,
    altEn: m.altEn,
    altAr: m.altAr,
    sizeBytes: m.sizeBytes,
    createdAt: m.createdAt.toISOString(),
    uses: Object.values(m._count).reduce((a, b) => a + b, 0),
  }));
  return (
    <>
      <PageHeader title="Media library" description={`${items.length} image${items.length === 1 ? "" : "s"}. Only the file path is stored in the database; files live in the uploads volume.`} />
      <MediaGrid items={items} />
    </>
  );
}
