"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { sanitizePlain, sanitizeRichText } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { CvError, deleteCv, storeCv } from "@/lib/cv-storage";
import { applicationSchema, jobSchema, type JobInput } from "@/lib/validations/careers";
import { isLocale } from "@/i18n/routing";
import type { Prisma } from "@/generated/prisma/client";
import { expire, fieldErrorsFrom, invalid, LOCALES, nullable, prismaError, type ActionResult } from "../action-utils";

function parseJson(value?: string): Prisma.InputJsonValue | undefined {
  if (!value) return undefined;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? (parsed as Prisma.InputJsonValue) : undefined;
  } catch {
    return undefined;
  }
}

/* ------------------------------------------------------------------- Public */

/**
 * Job application (multipart FormData: fields + `cv`). Same Zod schema as the client form;
 * the CV is checked by extension, size and file signature, then stored outside /uploads.
 * Errors are translation keys (careers.apply.errors.*).
 */
export async function submitApplication(formData: FormData, locale: string): Promise<ActionResult> {
  const parsed = applicationSchema.safeParse({
    jobId: formData.get("jobId"),
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    message: formData.get("message") ?? "",
    consent: formData.get("consent") === "true",
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) return { ok: false, error: "invalid", fieldErrors: fieldErrorsFrom(parsed.error) };
  if (parsed.data.website) return { ok: true }; // honeypot

  const ip = clientIp(await headers());
  if (!rateLimit(`apply:${ip}`, 5, 30 * 60_000).ok) return { ok: false, error: "rateLimited" };

  const job = await prisma.job.findFirst({
    where: { id: parsed.data.jobId, status: "PUBLISHED" },
    include: { translations: { where: { locale: "en" }, select: { title: true } } },
  });
  if (!job || (job.closesAt && job.closesAt < new Date())) return { ok: false, error: "closed" };

  const file = formData.get("cv");
  let stored;
  try {
    stored = await storeCv(file instanceof File ? file : (null as unknown as File));
  } catch (err) {
    if (err instanceof CvError) return { ok: false, error: "invalid", fieldErrors: { cv: err.code } };
    console.error("cv upload failed", err);
    return { ok: false, error: "generic" };
  }

  try {
    await prisma.jobApplication.create({
      data: {
        jobId: job.id,
        jobLabel: `${job.translations[0]?.title ?? "Job"} (${job.refCode})`,
        fullName: sanitizePlain(parsed.data.fullName),
        email: parsed.data.email,
        phone: sanitizePlain(parsed.data.phone),
        message: sanitizePlain(parsed.data.message),
        locale: isLocale(locale) ? locale : "en",
        ip,
        ...stored,
      },
    });
  } catch (err) {
    await deleteCv(stored.cvPath);
    console.error(err);
    return { ok: false, error: "generic" };
  }
  return { ok: true };
}

/* -------------------------------------------------------------------- Admin */

export async function saveJob(id: string | null, input: JobInput): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();
  const parsed = jobSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const d = parsed.data;

  const existing = id ? await prisma.job.findUnique({ where: { id }, select: { publishedAt: true } }) : null;
  if (id && !existing) return { ok: false, error: "This job no longer exists." };
  const publishedAt = d.publishedAt
    ? new Date(d.publishedAt)
    : d.status !== "DRAFT"
      ? (existing?.publishedAt ?? new Date())
      : (existing?.publishedAt ?? null);

  const base = {
    refCode: d.refCode.toUpperCase(),
    status: d.status,
    employmentType: d.employmentType,
    publishedAt,
    closesAt: d.closesAt ? new Date(d.closesAt) : null,
    companyId: nullable(d.companyId),
    departmentId: nullable(d.departmentId),
  };
  const translations = LOCALES.map((locale) => {
    const t = d.translations[locale];
    return {
      locale,
      slug: t.slug,
      title: sanitizePlain(t.title),
      city: sanitizePlain(t.city),
      summary: sanitizePlain(t.summary),
      descriptionHtml: sanitizeRichText(t.descriptionHtml),
      descriptionJson: parseJson(t.descriptionJson),
      seoTitle: sanitizePlain(t.seoTitle) || null,
      seoDescription: sanitizePlain(t.seoDescription) || null,
    };
  });

  try {
    const job = await prisma.$transaction(async (tx) => {
      const row = id ? await tx.job.update({ where: { id }, data: base }) : await tx.job.create({ data: base });
      for (const t of translations) {
        await tx.jobTranslation.upsert({
          where: { jobId_locale: { jobId: row.id, locale: t.locale } },
          update: t,
          create: { ...t, jobId: row.id },
        });
      }
      return row;
    });
    expire(TAGS.jobs);
    return { ok: true, data: { id: job.id }, message: d.status === "PUBLISHED" ? "Job saved and published." : "Job saved." };
  } catch (err) {
    return prismaError(err, { refCode: "refCode", slug: "translations.en.slug" });
  }
}

export async function deleteJob(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.job.delete({ where: { id } }); // applications are kept (jobId set to null)
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.jobs);
  redirect("/admin/jobs");
}

export async function setApplicationRead(id: string, read: boolean): Promise<ActionResult> {
  await requireAdmin();
  try {
    await prisma.jobApplication.update({ where: { id }, data: { readAt: read ? new Date() : null } });
  } catch (err) {
    return prismaError(err);
  }
  return { ok: true };
}

export async function deleteApplication(id: string): Promise<ActionResult> {
  await requireAdmin();
  const app = await prisma.jobApplication.findUnique({ where: { id }, select: { cvPath: true } });
  if (!app) return { ok: false, error: "This application no longer exists." };
  await prisma.jobApplication.delete({ where: { id } });
  await deleteCv(app.cvPath);
  return { ok: true, message: "Application and CV deleted." };
}
