"use server";

import fs from "node:fs/promises";
import { headers } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { sanitizePlain, sanitizeRichText } from "@/lib/sanitize";
import { TAGS } from "@/lib/cache-tags";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { passedTurnstile } from "@/lib/turnstile";
import { CvError, deleteCv, resolveCvPath, storeCv } from "@/lib/cv-storage";
import { CAREERS_EMAIL, logoAttachment, sendMail } from "@/lib/mailer";
import { applicationEmail } from "@/lib/emails/application-email";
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
    hpField: formData.get("hpField") ?? "",
  });
  if (!parsed.success) return { ok: false, error: "invalid", fieldErrors: fieldErrorsFrom(parsed.error) };
  if (parsed.data.hpField) return { ok: true }; // honeypot: a bot

  const ip = clientIp(await headers());
  if (!rateLimit(`apply:${ip}`, 5, 30 * 60_000).ok) return { ok: false, error: "rateLimited" };
  if (!(await passedTurnstile(formData.get("captcha")))) return { ok: false, error: "captcha" };

  const job = await prisma.job.findFirst({
    where: { id: parsed.data.jobId, status: "PUBLISHED" },
    include: { translations: { where: { locale: "en" }, select: { title: true, city: true } } },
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

  let application;
  try {
    application = await prisma.jobApplication.create({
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

  // Notify HR after the response is sent; the application is already saved in the dashboard.
  const app = application;
  const t = job.translations[0];
  after(() => notifyCareers(app, { title: t?.title ?? "Job", city: t?.city, refCode: job.refCode }));
  return { ok: true };
}

async function notifyCareers(
  app: { id: string; fullName: string; email: string; phone: string; message: string; locale: string; cvPath: string; cvName: string; cvMime: string; cvSize: number; createdAt: Date },
  job: { title: string; city?: string; refCode: string },
) {
  try {
    const cvFile = resolveCvPath(app.cvPath);
    const [logo, cv] = await Promise.all([logoAttachment(), cvFile ? fs.readFile(/*turbopackIgnore: true*/ cvFile) : null]);
    const { subject, html, text } = applicationEmail({
      ...app,
      jobTitle: job.title,
      refCode: job.refCode,
      city: job.city,
      hasLogo: !!logo,
    });
    await sendMail({
      to: CAREERS_EMAIL,
      replyTo: { name: app.fullName, address: app.email },
      subject,
      html,
      text,
      attachments: [
        ...(logo ? [logo] : []),
        ...(cv ? [{ filename: app.cvName, content: cv, contentType: app.cvMime }] : []),
      ],
    });
  } catch (err) {
    console.error("[mail] application notification failed", app.id, err);
  }
}

/* -------------------------------------------------------------------- Admin */

export async function saveJob(id: string | null, input: JobInput): Promise<ActionResult<{ id: string }>> {
  await requireUser("content");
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
  await requireUser("content");
  try {
    await prisma.job.delete({ where: { id } }); // applications are kept (jobId set to null)
  } catch (err) {
    return prismaError(err);
  }
  expire(TAGS.jobs);
  redirect("/admin/jobs");
}

export async function setApplicationRead(id: string, read: boolean): Promise<ActionResult> {
  await requireUser("inbox");
  try {
    await prisma.jobApplication.update({ where: { id }, data: { readAt: read ? new Date() : null } });
  } catch (err) {
    return prismaError(err);
  }
  return { ok: true };
}

export async function deleteApplication(id: string): Promise<ActionResult> {
  await requireUser("inbox");
  const app = await prisma.jobApplication.findUnique({ where: { id }, select: { cvPath: true } });
  if (!app) return { ok: false, error: "This application no longer exists." };
  await prisma.jobApplication.delete({ where: { id } });
  await deleteCv(app.cvPath);
  return { ok: true, message: "Application and CV deleted." };
}
