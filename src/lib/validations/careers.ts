import { z } from "zod";
import { localized, optionalText, requiredText, slugSchema } from "./common";
import { META_DESCRIPTION_MAX, META_TITLE_MAX } from "@/lib/meta-limits";

/* ----------------------------------------------------------------------------
 * Jobs (admin)
 * ------------------------------------------------------------------------- */
export const JOB_STATUSES = ["DRAFT", "PUBLISHED", "CLOSED"] as const;
export const EMPLOYMENT_TYPES = ["FULL_TIME", "PART_TIME", "CONTRACTOR", "TEMPORARY", "INTERN"] as const;

const dateString = z
  .string()
  .trim()
  .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), { error: "Invalid date" });

export const jobTranslationSchema = z.object({
  slug: slugSchema,
  title: requiredText(160, "Title"),
  city: requiredText(80, "City"),
  summary: requiredText(400, "Summary"),
  descriptionHtml: z
    .string()
    .max(200_000, { error: "Description is too long" })
    .refine((v) => v.replace(/<[^>]*>/g, "").trim().length > 0, { error: "Description is required" }),
  descriptionJson: z.string().max(2_000_000).optional(),
  seoTitle: optionalText(META_TITLE_MAX),
  seoDescription: optionalText(META_DESCRIPTION_MAX),
});

export const jobSchema = z
  .object({
    refCode: requiredText(30, "Reference").regex(/^[A-Za-z0-9-]+$/, { error: "Use letters, numbers and hyphens" }),
    status: z.enum(JOB_STATUSES),
    employmentType: z.enum(EMPLOYMENT_TYPES),
    publishedAt: dateString,
    closesAt: dateString,
    companyId: z.string().max(40),
    departmentId: z.string().max(40),
    translations: localized(jobTranslationSchema),
  })
  .refine((v) => !v.closesAt || !v.publishedAt || Date.parse(v.closesAt) >= Date.parse(v.publishedAt), {
    path: ["closesAt"],
    error: "The closing date must be after the publish date",
  });
export type JobInput = z.input<typeof jobSchema>;

/* ----------------------------------------------------------------------------
 * Applications (public form). Error messages are translation keys
 * under `careers.apply.errors.*`, like the contact form.
 * ------------------------------------------------------------------------- */
const phoneRegex = /^\+?[0-9\s\-()]{6,20}$/;

export const applicationSchema = z.object({
  jobId: z.string().min(1).max(40),
  fullName: z.string().trim().min(2, { error: "required" }).max(120, { error: "tooLong" }),
  email: z.email({ error: "email" }).trim().max(200, { error: "tooLong" }),
  phone: z.string().trim().regex(phoneRegex, { error: "phone" }),
  message: z.string().trim().max(3000, { error: "tooLong" }),
  consent: z.literal(true, { error: "consent" }),
  /**
   * Honeypot: hidden from people, filled in by spam bots. The server drops a message that has it; the
   * browser does not check it, so a value put there by autofill can never silently block a real person.
   * The name is meaningless on purpose: browsers autofill fields named like "website" or "url".
   */
  hpField: z.string().max(500).optional(),
});
export type ApplicationInput = z.input<typeof applicationSchema>;

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_EXTENSIONS = ["pdf", "doc", "docx"] as const;
export const CV_ACCEPT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export type CvError = "cvRequired" | "cvType" | "cvSize";

/** Cheap checks shared by the browser and the server (the server also checks the file signature). */
export function checkCvFile(file: { name: string; size: number } | null | undefined): CvError | null {
  if (!file || file.size === 0) return "cvRequired";
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!(CV_EXTENSIONS as readonly string[]).includes(ext)) return "cvType";
  if (file.size > CV_MAX_BYTES) return "cvSize";
  return null;
}
