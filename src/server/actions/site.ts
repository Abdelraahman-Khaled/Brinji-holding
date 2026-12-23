"use server";

/** Site content blocks, settings, media library and inbox. */
import { headers } from "next/headers";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/require-admin";
import { can } from "@/lib/roles";
import { sanitizePlain, sanitizeRichText } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import { deleteUploadedFile } from "@/lib/uploads";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { passedTurnstile } from "@/lib/turnstile";
import { IMAGE_BLOCKS, TEXT_BLOCKS } from "@/content/blocks";
import { CAROUSEL_KEY } from "@/content/carousel";
import { loadPageSeo, loadSiteMeta, SETTINGS_KEY } from "@/lib/data";
import { mediaUsage } from "@/server/media-usage";
import { META_FIELDS, SITE_META_KEY } from "@/lib/site-meta";
import { PAGE_SEO_KEY, SEO_PAGES } from "@/content/page-seo";
import {
  contentGroupSchema,
  mediaAltSchema,
  settingsSchema,
  siteMetaEntrySchema,
  pageSeoSchema,
  type PageSeoInput,
  type ContentGroupInput,
  type SiteMetaEntryInput,
  type MediaAltInput,
  type SettingsInput,
} from "@/lib/validations/content";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";
import { isLocale } from "@/i18n/routing";
import { CAREERS_EMAIL, logoAttachment, sendMail } from "@/lib/mailer";
import { contactEmail } from "@/lib/emails/contact-email";
import { expire, invalid, LOCALES, prismaError, type ActionResult } from "../action-utils";

/* ------------------------------------------------------------ Content blocks */
export async function saveContentGroup(input: ContentGroupInput): Promise<ActionResult> {
  await requireUser("content");
  const parsed = contentGroupSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { texts, images, carousel } = parsed.data;

  const textDefs = new Map(TEXT_BLOCKS.map((b) => [b.key, b]));
  const imageKeys = new Set(IMAGE_BLOCKS.map((b) => b.key));
  // Rewrite every submitted key in three queries (delete, re-create the overrides, carousel): one query per
  // field went past the transaction time limit on a remote database for long pages such as Home.
  const touched: string[] = [];
  const rows: { key: string; locale: (typeof LOCALES)[number]; value: string; mediaId: string | null }[] = [];

  for (const [key, values] of Object.entries(texts)) {
    const def = textDefs.get(key);
    if (!def) continue; // ignore unknown keys
    touched.push(key);
    for (const locale of LOCALES) {
      const raw = values[locale] ?? "";
      const value = def.kind === "rich" ? sanitizeRichText(raw) : sanitizePlain(raw);
      // Saving the default text (or an empty field) removes the override
      if (value !== "" && value !== def.defaults[locale]) rows.push({ key, locale, value, mediaId: null });
    }
  }

  for (const [key, values] of Object.entries(images)) {
    if (!imageKeys.has(key)) continue;
    touched.push(key);
    for (const locale of LOCALES) {
      const mediaId = values[locale] || null;
      if (mediaId) rows.push({ key, locale, value: "", mediaId });
    }
  }

  const ops: Prisma.PrismaPromise<unknown>[] = [
    prisma.contentBlock.deleteMany({ where: { key: { in: touched } } }),
    ...(rows.length ? [prisma.contentBlock.createMany({ data: rows })] : []),
  ];

  if (carousel && parsed.data.group === "home") {
    // Keep only companies that still exist, each once
    const known = new Set((await prisma.company.findMany({ select: { id: true } })).map((c) => c.id));
    const seen = new Set<string>();
    const items = carousel.items.filter((i) => known.has(i.id) && !seen.has(i.id) && seen.add(i.id));
    const value = { items, seconds: Math.round(carousel.seconds * 10) / 10 };
    ops.push(prisma.siteSetting.upsert({ where: { key: CAROUSEL_KEY }, update: { value }, create: { key: CAROUSEL_KEY, value } }));
  }

  try {
    await prisma.$transaction(ops);
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.content);
  if (carousel) expire(TAGS.settings);
  return { ok: true, message: "Content saved." };
}

/* ------------------------------------------------------------------ Settings */
export async function saveSettings(input: SettingsInput): Promise<ActionResult> {
  await requireUser("admin");
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  // Keep keys this form no longer edits (the old SEO defaults, read as a fallback)
  const current = await prisma.siteSetting.findUnique({ where: { key: SETTINGS_KEY } });
  const value = { ...((current?.value as Record<string, unknown> | null) ?? {}), ...parsed.data };
  await prisma.siteSetting.upsert({ where: { key: SETTINGS_KEY }, update: { value }, create: { key: SETTINGS_KEY, value } });
  expire(TAGS.settings);
  return { ok: true, message: "Settings saved." };
}

/* ------------------------------------------------------------- Per-page SEO */
export async function savePageSeo(input: PageSeoInput): Promise<ActionResult> {
  const user = await requireUser("content");
  const parsed = pageSeoSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { page, title, description, keywords, ogImageId } = parsed.data;
  const current = await loadPageSeo();
  // Custom code runs on the public site: only admins may change it, an editor's save keeps what is there
  const { headerTag, bodyTag } = can(user.role, "admin") ? parsed.data : current[page];
  const def = SEO_PAGES.find((p) => p.id === page)!;
  // Saving the default text stores "" so later changes to the defaults still apply
  const own = (v: { en: string; ar: string }, d: { en: string; ar: string }) => ({
    en: sanitizePlain(v.en) === d.en ? "" : sanitizePlain(v.en),
    ar: sanitizePlain(v.ar) === d.ar ? "" : sanitizePlain(v.ar),
  });
  const entry = {
    title: own(title, def.defaults.title),
    description: own(description, def.defaults.description),
    keywords: { en: sanitizePlain(keywords.en), ar: sanitizePlain(keywords.ar) },
    // Site owner code (analytics, pixels): injected as written, admins only
    headerTag: headerTag.trim(),
    bodyTag: bodyTag.trim(),
    ogImageId: ogImageId ?? "",
  };
  const all = { ...current, [page]: entry };
  await prisma.siteSetting.upsert({ where: { key: PAGE_SEO_KEY }, update: { value: all }, create: { key: PAGE_SEO_KEY, value: all } });
  expire(TAGS.settings);
  return { ok: true, message: `${def.title}: SEO saved.` };
}

/* ----------------------------------------------------------- SEO & Tracking */
export async function saveSiteMetaEntry(input: SiteMetaEntryInput): Promise<ActionResult> {
  await requireUser("admin");
  const parsed = siteMetaEntrySchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { key, all, en, ar } = parsed.data;
  const field = META_FIELDS.find((f) => f.key === key)!;
  // Header/body tags are site owner code (analytics, pixels) and are injected as written;
  // every other value is plain text.
  const clean = (v: string) => (field.kind === "code" ? v : sanitizePlain(v));
  const entry = field.key === "siteUrl" ? { all: clean(all).replace(/\/+$/, ""), en: "", ar: "" } : { all: clean(all), en: clean(en), ar: clean(ar) };
  const meta = { ...(await loadSiteMeta()), [key]: entry };
  await prisma.siteSetting.upsert({ where: { key: SITE_META_KEY }, update: { value: meta }, create: { key: SITE_META_KEY, value: meta } });
  expire(TAGS.settings);
  return { ok: true, message: `${field.label} saved.` };
}

/* --------------------------------------------------------------------- Media */
export async function updateMediaAlt(id: string, input: MediaAltInput): Promise<ActionResult> {
  await requireUser("media");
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
  await requireUser("mediaLibrary");
  const media = await prisma.media.findUnique({ where: { id }, select: { path: true } });
  if (!media) return { ok: false, error: "This image no longer exists." };
  const uses = (await mediaUsage([id])).get(id) ?? [];
  if (uses.length) {
    const list = uses.slice(0, 3).join(" · ") + (uses.length > 3 ? ` · +${uses.length - 3} more` : "");
    return { ok: false, error: `Still in use (${list}). Replace it there first, then delete it.` };
  }
  await prisma.media.delete({ where: { id } });
  await deleteUploadedFile(media.path);
  expire(TAGS.media);
  return { ok: true, message: "Image deleted." };
}

/* --------------------------------------------------------------------- Inbox */
export async function submitContact(input: ContactInput, locale: string, captcha: string): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  // Honeypot filled: pretend success, store nothing
  if (parsed.data.hpField) return { ok: true }; // honeypot: a bot

  const ip = clientIp(await headers());
  if (!rateLimit(`contact:${ip}`, 5, 10 * 60_000).ok) {
    return { ok: false, error: "rateLimited" };
  }
  if (!(await passedTurnstile(captcha))) return { ok: false, error: "captcha" };
  const msg = await prisma.contactMessage.create({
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
  // Email the team after the response is sent; the message is already saved in the dashboard.
  after(() => notifyContact(msg));
  return { ok: true };
}

async function notifyContact(msg: {
  id: string; topic: string; fullName: string; email: string; phone: string; message: string; page: string; locale: string; createdAt: Date;
}) {
  try {
    const logo = await logoAttachment();
    const { subject, html, text } = contactEmail({ ...msg, hasLogo: !!logo });
    await sendMail({
      to: CAREERS_EMAIL,
      replyTo: { name: msg.fullName, address: msg.email },
      subject,
      html,
      text,
      attachments: logo ? [logo] : [],
    });
  } catch (err) {
    console.error("[mail] contact notification failed", msg.id, err);
  }
}

export async function setMessageRead(id: string, read: boolean): Promise<ActionResult> {
  await requireUser("inbox");
  try {
    await prisma.contactMessage.update({ where: { id }, data: { readAt: read ? new Date() : null } });
  } catch (err) {
    return prismaError(err);
  }
  return { ok: true };
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  await requireUser("inbox");
  try {
    await prisma.contactMessage.delete({ where: { id } });
  } catch (err) {
    return prismaError(err);
  }
  return { ok: true, message: "Message deleted." };
}
