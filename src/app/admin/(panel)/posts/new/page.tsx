import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { siteToday } from "@/lib/publish-date";
import { PageHeader } from "@/components/admin/page-header";
import { previewSite, writerOptions } from "@/server/admin-data";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "New post" };

const emptyTranslation = { slug: "", title: "", excerpt: "", contentHtml: "", seoTitle: "", seoDescription: "", faq: [] };

export default async function NewPostPage() {
  const user = await requireUser("posts");
  const [companies, writers, site] = await Promise.all([
    prisma.company.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    user.role === "WRITER" ? null : writerOptions(),
    previewSite(),
  ]);
  return (
    <>
      <PageHeader title="New post" back={{ href: "/admin/posts", label: "News & Media" }} />
      <PostForm
        id={null}
        companies={companies.map((c) => ({ value: c.id, label: c.name }))}
        writers={writers}
        site={site}
        today={siteToday()}
        cover={null}
        ogImage={null}
        defaultValues={{
          authorId: user.role === "WRITER" ? user.id : "",
          status: "DRAFT",
          publishedAt: "",
          country: "",
          companyId: "",
          coverId: "",
          ogImageId: "",
          translations: { en: { ...emptyTranslation }, ar: { ...emptyTranslation } },
        }}
      />
    </>
  );
}
