import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale, MEDIA_ITEM, previewSite, toMediaItem, writerOptions } from "@/server/admin-data";
import { faqItems } from "@/lib/faq";
import { dayOf, postState, siteToday } from "@/lib/publish-date";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: PageProps<"/admin/posts/[id]">) {
  const user = await requireUser("posts");
  const { id } = await params;
  const [post, companies, site] = await Promise.all([
    prisma.post.findUnique({ where: { id }, include: { translations: true, cover: MEDIA_ITEM, ogImage: MEDIA_ITEM } }),
    prisma.company.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    previewSite(),
  ]);
  // A writer's own posts only: any other post does not exist for them
  if (!post || (user.role === "WRITER" && post.authorId !== user.id)) notFound();
  const writers = user.role === "WRITER" ? null : await writerOptions(post.authorId);

  const t = byLocale(post.translations, ["slug", "title", "excerpt", "contentHtml", "seoTitle", "seoDescription"] as const);
  const json = Object.fromEntries(post.translations.map((tr) => [tr.locale, tr.contentJson ? JSON.stringify(tr.contentJson) : undefined]));
  const faq = (locale: "en" | "ar") => faqItems(post.translations.find((tr) => tr.locale === locale)?.faq);
  const title = t.en.title || t.ar.title || "Edit post";

  return (
    <>
      <PageHeader title={title} description="Edit the article in both languages." back={{ href: "/admin/posts", label: "News & Media" }} />
      <PostForm
        id={post.id}
        companies={companies.map((c) => ({ value: c.id, label: c.name }))}
        writers={writers}
        site={site}
        today={siteToday()}
        cover={toMediaItem(post.cover)}
        ogImage={toMediaItem(post.ogImage)}
        publicSlugs={postState(post) === "PUBLISHED" ? { en: t.en.slug, ar: t.ar.slug } : null}
        defaultValues={{
          authorId: post.authorId ?? "",
          status: post.status,
          publishedAt: post.publishedAt ? dayOf(post.publishedAt) : "",
          country: post.country ?? "",
          companyId: post.companyId ?? "",
          coverId: post.coverId ?? "",
          ogImageId: post.ogImageId ?? "",
          translations: {
            en: { ...t.en, contentJson: json.en, faq: faq("en") },
            ar: { ...t.ar, contentJson: json.ar, faq: faq("ar") },
          },
        }}
      />
    </>
  );
}
