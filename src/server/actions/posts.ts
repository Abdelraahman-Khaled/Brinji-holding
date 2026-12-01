"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { sanitizePlain, sanitizeRichText } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import { postSchema, type PostInput } from "@/lib/validations/content";
import type { Prisma } from "@/generated/prisma/client";
import { expire, invalid, LOCALES, nullable, prismaError, type ActionResult } from "../action-utils";

function parseJson(value?: string): Prisma.InputJsonValue | undefined {
  if (!value) return undefined;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? (parsed as Prisma.InputJsonValue) : undefined;
  } catch {
    return undefined;
  }
}

export async function savePost(id: string | null, input: PostInput): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  const existing = id ? await prisma.post.findUnique({ where: { id }, select: { publishedAt: true } }) : null;
  if (id && !existing) return { ok: false, error: "This post no longer exists." };

  // Publishing without a date stamps it now; an explicit date is kept (allows back-dating)
  const publishedAt = data.publishedAt
    ? new Date(data.publishedAt)
    : data.status === "PUBLISHED"
      ? (existing?.publishedAt ?? new Date())
      : (existing?.publishedAt ?? null);

  const base = {
    status: data.status,
    publishedAt,
    country: data.country || null,
    companyId: nullable(data.companyId),
    coverId: nullable(data.coverId),
    ogImageId: nullable(data.ogImageId),
  };

  const translations = LOCALES.map((locale) => {
    const t = data.translations[locale];
    return {
      locale,
      slug: t.slug,
      title: sanitizePlain(t.title),
      excerpt: sanitizePlain(t.excerpt),
      contentHtml: sanitizeRichText(t.contentHtml),
      contentJson: parseJson(t.contentJson),
      seoTitle: sanitizePlain(t.seoTitle) || null,
      seoDescription: sanitizePlain(t.seoDescription) || null,
    };
  });

  try {
    const post = await prisma.$transaction(async (tx) => {
      const row = id
        ? await tx.post.update({ where: { id }, data: base })
        : await tx.post.create({ data: base });
      for (const t of translations) {
        await tx.postTranslation.upsert({
          where: { postId_locale: { postId: row.id, locale: t.locale } },
          update: t,
          create: { ...t, postId: row.id },
        });
      }
      return row;
    });
    expire(TAGS.posts);
    return { ok: true, data: { id: post.id }, message: data.status === "PUBLISHED" ? "Post saved and published." : "Draft saved." };
  } catch (err) {
    return prismaError(err, { slug: "translations.en.slug" });
  }
}

export async function deletePost(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.post.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.posts);
  redirect("/admin/posts");
}
