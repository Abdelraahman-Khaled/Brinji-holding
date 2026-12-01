"use server";

/** Site content blocks, settings, media library and inbox. */
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { sanitizePlain, sanitizeRichText } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import { deleteUploadedFile } from "@/lib/uploads";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { IMAGE_BLOCKS, TEXT_BLOCKS } from "@/content/blocks";
import { SETTINGS_KEY } from "@/lib/data";
import {
  contentGroupSchema,
  mediaAltSchema,
  settingsSchema,
  type ContentGroupInput,
  type MediaAltInput,
  type SettingsInput,
} from "@/lib/validations/content";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";
import { isLocale } from "@/i18n/routing";
import { expire, invalid, LOCALES, prismaError, type ActionResult } from "../action-utils";

/* ------------------------------------------------------------ Content blocks */
export async function saveContentGroup(input: ContentGroupInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = contentGroupSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { texts, images } = parsed.data;

  const textDefs = new Map(TEXT_BLOCKS.map((b) => [b.key, b]));
  const imageKeys = new Set(IMAGE_BLOCKS.map((b) => b.key));
  const ops = [];

  for (const [key, values] of Object.entries(texts)) {
    const def = textDefs.get(key);
    if (!def) continue; // ignore unknown keys
    for (const locale of LOCALES) {
      const raw = values[locale] ?? "";
      const value = def.kind === "rich" ? sanitizeRichText(raw) : sanitizePlain(raw);
      // Saving the default text (or an empty field) removes the override
      if (value === "" || value === def.defaults[locale]) {
        ops.push(prisma.contentBlock.deleteMany({ where: { key, locale } }));
      } else {
        ops.push(
          prisma.contentBlock.upsert({
            where: { key_locale: { key, locale } },
            update: { value, mediaId: null },
            create: { key, locale, value },
          }),
        );
      }
    }
  }

  for (const [key, values] of Object.entries(images)) {
    if (!imageKeys.has(key)) continue;
    for (const locale of LOCALES) {
      const mediaId = values[locale] || null;
      if (!mediaId) {
        ops.push(prisma.contentBlock.deleteMany({ where: { key, locale } }));
      } else {
        ops.push(
          prisma.contentBlock.upsert({
            where: { key_locale: { key, locale } },
            update: { mediaId, value: "" },
            create: { key, locale, value: "", mediaId },
          }),
        );
      }
    }
  }

  try {
    await prisma.$transaction(ops);
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.content);
  return { ok: true, message: "Content saved." };
}

/* ------------------------------------------------------------------ Settings */
export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const value = { ...parsed.data, ogImageId: parsed.data.ogImageId || null };
  await prisma.siteSetting.upsert({ where: { key: SETTINGS_KEY }, update: { value }, create: { key: SETTINGS_KEY, value } });
  expire(TAGS.settings);
  return { ok: true, message: "Settings saved." };
}

/* --------------------------------------------------------------------- Media */
export async function updateMediaAlt(id: string, input: MediaAltInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = mediaAltSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  try {
    await prisma.media.update({
      where: { id },
      data: { altEn: sanitizePlain(parsed.data.altEn), altAr: sanitizePlain(parsed.data.altAr) },
    });
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.media);
  return { ok: true, message: "Alt text saved." };
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  await requireAdmin();
  const media = await prisma.media.findUnique({
    where: { id },
    include: { _count: { select: { companyLogos: true, partnerLogos: true, postCovers: true, postOgImages: true, contentBlocks: true } } },
  });
  if (!media) return { ok: false, error: "This image no longer exists." };
  const uses = Object.values(media._count).reduce((a, b) => a + b, 0);
  const settings = await prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
  const usedBySettings = (settings?.value as { ogImageId?: string } | null)?.ogImageId === id;
  const usedInRichText = await prisma.postTranslation.count({ where: { contentHtml: { contains: media.path } } });
  if (uses > 0 || usedBySettings || usedInRichText > 0) {
    return { ok: false, error: "This image is still in use. Replace it where it is used, then delete it." };
  }
  await prisma.media.delete({ where: { id } });
  await deleteUploadedFile(media.path);
  expire(TAGS.media);
  return { ok: true, message: "Image deleted." };
}

/* --------------------------------------------------------------------- Inbox */
export async function submitContact(input: ContactInput, locale: string): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  // Honeypot filled: pretend success, store nothing
  if (parsed.data.website) return { ok: true };

  const ip = clientIp(await headers());
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000).ok) {
    return { ok: false, error: "rateLimited" };
  }
  await prisma.contactMessage.create({
    data: {
      topic: parsed.data.topic,
      fullName: sanitizePlain(parsed.data.fullName),
      email: parsed.data.email,
      phone: sanitizePlain(parsed.data.phone),
      message: sanitizePlain(parsed.data.message),
      page: sanitizePlain(parsed.data.page ?? ""),
      locale: isLocale(locale) ? locale : "en",
      ip,
    },
  });
  return { ok: true };
}

export async function setMessageRead(id: string, read: boolean): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.contactMessage.update({ where: { id }, data: { readAt: read ? new Date() : null } });
  } catch (err) {
    return prismaError(err);
  }
  return { ok: true };
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.contactMessage.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  return { ok: true, message: "Message deleted." };
}
