import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { BLOCK_GROUPS, IMAGE_BLOCKS, TEXT_BLOCKS } from "@/content/blocks";
import { images } from "@/content/images.generated";
import { toMediaItem } from "@/server/admin-data";
import { ContentEditor, type GroupView } from "./content-editor";

export const metadata: Metadata = { title: "Site content" };

export default async function ContentPage() {
  await requireAdmin();
  const rows = await prisma.contentBlock.findMany({
    include: { media: { select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true } } },
  });
  const find = (key: string, locale: "en" | "ar") => rows.find((r) => r.key === key && r.locale === locale);

  const groups: GroupView[] = BLOCK_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    texts: TEXT_BLOCKS.filter((b) => b.group === g.id).map((b) => ({
      key: b.key,
      label: b.label,
      kind: b.kind,
      defaults: b.defaults,
      values: { en: find(b.key, "en")?.value || b.defaults.en, ar: find(b.key, "ar")?.value || b.defaults.ar },
    })),
    images: IMAGE_BLOCKS.filter((b) => b.group === g.id).map((b) => ({
      key: b.key,
      label: b.label,
      defaultSrc: images[b.defaultImage].src,
      values: { en: find(b.key, "en")?.mediaId ?? "", ar: find(b.key, "ar")?.mediaId ?? "" },
      media: { en: toMediaItem(find(b.key, "en")?.media), ar: toMediaItem(find(b.key, "ar")?.media) },
    })),
  })).filter((g) => g.texts.length || g.images.length);

  return (
    <>
      <PageHeader
        title="Site content"
        description="Every heading, paragraph and page image on the website, in English and Arabic. Changes go live as soon as you save."
      />
      <ContentEditor groups={groups} />
    </>
  );
}
