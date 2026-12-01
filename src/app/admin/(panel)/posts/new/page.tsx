import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { PostForm } from "../post-form";

export const metadata: Metadata = { title: "New post" };

const emptyTranslation = { slug: "", title: "", excerpt: "", contentHtml: "", seoTitle: "", seoDescription: "" };

export default async function NewPostPage() {
  await requireAdmin();
  const companies = await prisma.company.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHeader title="New post" back={{ href: "/admin/posts", label: "News & Media" }} />
      <PostForm
        id={null}
        companies={companies.map((c) => ({ value: c.id, label: c.name }))}
        cover={null}
        ogImage={null}
        defaultValues={{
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
