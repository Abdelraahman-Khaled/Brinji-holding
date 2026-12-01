import { z } from "zod";
import {
  asciiSlugSchema,
  countrySchema,
  localized,
  mediaIdSchema,
  optionalText,
  optionalUrl,
  requiredText,
  requiredUrl,
  slugSchema,
  COUNTRIES,
} from "./common";

/* ----------------------------------------------------------------------------
 * Blog posts
 * ------------------------------------------------------------------------- */
export const POST_STATUSES = ["DRAFT", "PUBLISHED"] as const;

export const postTranslationSchema = z.object({
  slug: slugSchema,
  title: requiredText(200, "Title"),
  excerpt: requiredText(600, "Excerpt"),
  contentHtml: z
    .string()
    .max(300_000, { error: "Content is too long" })
    .refine((v) => v.replace(/<[^>]*>/g, "").trim().length > 0 || /<img/i.test(v), { error: "Content is required" }),
  /** ProseMirror JSON, serialised on the client (kept for re-editing) */
  contentJson: z.string().max(2_000_000).optional(),
  seoTitle: optionalText(70),
  seoDescription: optionalText(170),
});

export const postSchema = z.object({
  status: z.enum(POST_STATUSES),
  /** yyyy-mm-dd; empty = now when publishing */
  publishedAt: z
    .string()
    .trim()
    .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), { error: "Invalid date" }),
  country: z.union([countrySchema, z.literal("")]),
  companyId: z.string().max(40),
  coverId: mediaIdSchema,
  ogImageId: mediaIdSchema,
  translations: localized(postTranslationSchema),
});
export type PostInput = z.input<typeof postSchema>;

/* ----------------------------------------------------------------------------
 * Companies
 * ------------------------------------------------------------------------- */
export const companySchema = z.object({
  slug: asciiSlugSchema,
  name: requiredText(80, "Name"),
  country: countrySchema,
  filterLabel: requiredText(40, "Filter label"),
  website: optionalUrl,
  logoId: mediaIdSchema,
  translations: localized(
    z.object({
      activity: requiredText(120, "Activity"),
      location: requiredText(120, "Location"),
      headline: requiredText(160, "Headline"),
      description: requiredText(2000, "Description"),
    }),
  ),
});
export type CompanyInput = z.input<typeof companySchema>;

/* ----------------------------------------------------------------------------
 * Partners
 * ------------------------------------------------------------------------- */
export const partnerSchema = z.object({
  slug: asciiSlugSchema,
  name: requiredText(120, "Name"),
  website: requiredUrl,
  countries: z.array(z.enum(COUNTRIES)).min(1, { error: "Choose at least one country" }),
  companyIds: z.array(z.string().max(40)),
  logoId: mediaIdSchema,
  translations: localized(z.object({ description: requiredText(2000, "Description") })),
});
export type PartnerInput = z.input<typeof partnerSchema>;

/* ----------------------------------------------------------------------------
 * Timeline
 * ------------------------------------------------------------------------- */
export const timelineSchema = z.object({
  year: z.coerce.number<number>().int({ error: "Enter a year" }).min(1900).max(2100),
  inHero: z.boolean(),
  translations: localized(
    z.object({ title: requiredText(160, "Title"), description: optionalText(1000) }),
  ),
});
export type TimelineInput = z.input<typeof timelineSchema>;

/* ----------------------------------------------------------------------------
 * Offices
 * ------------------------------------------------------------------------- */
export const officeSchema = z.object({
  country: countrySchema,
  phone: requiredText(40, "Phone").regex(/^\+?[0-9\s\-()]{6,30}$/, { error: "Enter a valid phone number" }),
  mapQuery: requiredText(300, "Map search text"),
  translations: localized(z.object({ name: requiredText(80, "Name"), address: requiredText(400, "Address") })),
});
export type OfficeInput = z.input<typeof officeSchema>;

/* ----------------------------------------------------------------------------
 * Departments
 * ------------------------------------------------------------------------- */
export const departmentSchema = z.object({
  slug: asciiSlugSchema,
  translations: localized(z.object({ name: requiredText(120, "Name") })),
});
export type DepartmentInput = z.input<typeof departmentSchema>;

/* ----------------------------------------------------------------------------
 * Site content blocks (one admin tab = one group)
 * ------------------------------------------------------------------------- */
export const contentGroupSchema = z.object({
  group: z.string().max(40),
  texts: z.record(z.string().max(80), localized(z.string().max(50_000))),
  images: z.record(z.string().max(80), localized(mediaIdSchema)),
});
export type ContentGroupInput = z.input<typeof contentGroupSchema>;

/* ----------------------------------------------------------------------------
 * Settings
 * ------------------------------------------------------------------------- */
export const settingsSchema = z.object({
  phone: requiredText(40, "Phone"),
  email: z.union([z.email({ error: "Enter a valid email" }), z.literal("")]),
  socials: z.object({
    facebook: optionalUrl,
    instagram: optionalUrl,
    linkedin: optionalUrl,
    x: optionalUrl,
    youtube: optionalUrl,
  }),
  seoTitle: localized(requiredText(70, "Default title")),
  seoDescription: localized(requiredText(170, "Default description")),
  ogImageId: mediaIdSchema,
});
export type SettingsInput = z.input<typeof settingsSchema>;

/* ----------------------------------------------------------------------------
 * Media
 * ------------------------------------------------------------------------- */
export const mediaAltSchema = z.object({
  altEn: optionalText(200),
  altAr: optionalText(200),
});
export type MediaAltInput = z.input<typeof mediaAltSchema>;

export const UPLOAD_MAX_BYTES = 15 * 1024 * 1024;
export const UPLOAD_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif,image/tiff";
