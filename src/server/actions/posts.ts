"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { sanitizePlain, sanitizeRichText } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import { dayOf, postState, publishMoment, siteToday } from "@/lib/publish-date";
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
  const user = await requireUser("posts");
  const isWriter = user.role === "WRITER";
  // Writers always sign their own posts, whatever the form sent
  const parsed = postSchema.safeParse(isWriter ? { ...input, authorId: user.id } : input);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  const existing = id ? await prisma.post.findUnique({ where: { id }, select: { status: true, publishedAt: true, authorId: true } }) : null;
  if (id && (!existing || (isWriter && existing.authorId !== user.id))) return { ok: false, error: "This post no longer exists." };

  // A newly chosen author has to be an active writer; the current one may have been deactivated since
  if (!isWriter && data.authorId && data.authorId !== existing?.authorId) {
    const writer = await prisma.user.findFirst({ where: { id: data.authorId, role: "WRITER", active: true }, select: { id: true } });
    if (!writer) return { ok: false, error: "Choose an active writer.", fieldErrors: { authorId: "Choose an active writer" } };
  }

  // No back-dating: an article already on the site keeps its date, any other one starts today at the earliest.
  // A later day leaves it waiting: the site shows it from that day on (see livePosts in lib/data.ts)
  const today = siteToday();
  const day = data.publishedAt && dayOf(new Date(data.publishedAt));
  const saved = existing?.publishedAt ?? null;
  const isLive = !!existing && postState(existing) === "PUBLISHED";
  const unchanged = !!saved && day === dayOf(saved);
  if (day && day < today && !(unchanged && (isLive || data.status === "DRAFT"))) {
    const message = "Choose today or a later date, or leave it empty to publish today";
    return { ok: false, error: `${message}.`, fieldErrors: { publishedAt: message } };
  }
  let publishedAt: Date | null;
  if (day) publishedAt = unchanged ? saved : publishMoment(day);
  else if (data.status === "DRAFT") publishedAt = null;
  else publishedAt = (isLive && saved) || publishMoment(today);

  const base = {
    status: data.status,
    publishedAt,
    authorId: nullable(data.authorId),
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
      // plain text, escaped by React where it is shown
      faq: t.faq.filter((item) => item.question && item.answer),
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
    const message = { PUBLISHED: "Post saved and published.", SCHEDULED: "Post saved. It publishes itself on the chosen date.", DRAFT: "Draft saved." }[postState(post)];
    return { ok: true, data: { id: post.id }, message };
  } catch (err) {
    return prismaError(err, { slug: "translations.en.slug" });
  }
}

export async function deletePost(id: string): Promise<ActionResult> {
  const user = await requireUser("posts");
  try {
    await prisma.post.delete({ where: { id, ...(user.role === "WRITER" ? { authorId: user.id } : {}) } });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.posts);
  redirect("/admin/posts");
}
