import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale, toMediaItem } from "@/server/admin-data";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "Edit post" };

const MEDIA = { select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true } } as const;

export default async function EditPostPage({ params }: PageProps<"/admin/posts/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [post, companies] = await Promise.all([
    prisma.post.findUnique({ where: { id }, include: { translations: true, cover: MEDIA, ogImage: MEDIA } }),
    prisma.company.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!post) notFound();

  const t = byLocale(post.translations, ["slug", "title", "excerpt", "contentHtml", "seoTitle", "seoDescription"] as const);
  const json = Object.fromEntries(post.translations.map((tr) => [tr.locale, tr.contentJson ? JSON.stringify(tr.contentJson) : undefined]));
  const title = t.en.title || t.ar.title || "Edit post";

  return (
    <>
      <PageHeader title={title} description="Edit the article in both languages." back={{ href: "/admin/posts", label: "News & Media" }} />
      <PostForm
        id={post.id}
        companies={companies.map((c) => ({ value: c.id, label: c.name }))}
        cover={toMediaItem(post.cover)}
        ogImage={toMediaItem(post.ogImage)}
        publicSlugs={post.status === "PUBLISHED" ? { en: t.en.slug, ar: t.ar.slug } : null}
        defaultValues={{
          status: post.status,
          publishedAt: post.publishedAt ? post.publishedAt.toISOString().slice(0, 10) : "",
          country: post.country ?? "",
          companyId: post.companyId ?? "",
          coverId: post.coverId ?? "",
          ogImageId: post.ogImageId ?? "",
          translations: {
            en: { ...t.en, contentJson: json.en },
            ar: { ...t.ar, contentJson: json.ar },
          },
        }}
      />
    </>
  );
}
