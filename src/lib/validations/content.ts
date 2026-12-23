import { z } from "zod";
import { CAROUSEL_MAX_SECONDS, CAROUSEL_MIN_SECONDS } from "@/content/carousel";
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
import { FAQ_MAX } from "@/lib/faq";
import { META_DESCRIPTION_MAX, META_TITLE_MAX } from "@/lib/meta-limits";
import { META_FIELDS, type MetaKey } from "@/lib/site-meta";
import { SEO_PAGE_IDS } from "@/content/page-seo";

/* ----------------------------------------------------------------------------
 * Blog posts
 * ------------------------------------------------------------------------- */
export const POST_STATUSES = ["DRAFT", "PUBLISHED"] as const;

/** Optional. An entry left completely empty is dropped when saving */
const faqSchema = z
  .array(z.object({ question: optionalText(300), answer: optionalText(2000) }))
  .max(FAQ_MAX, { error: `At most ${FAQ_MAX} questions` })
  .superRefine((items, ctx) =>
    items.forEach((item, i) => {
      if (item.question && !item.answer) ctx.addIssue({ code: "custom", path: [i, "answer"], message: "Write the answer, or remove the question" });
      if (item.answer && !item.question) ctx.addIssue({ code: "custom", path: [i, "question"], message: "Write the question, or remove the answer" });
    }),
  );

export const postTranslationSchema = z.object({
  slug: slugSchema,
  title: requiredText(200, "Title"),
  excerpt: requiredText(600, "Description"),
  contentHtml: z
    .string()
    .max(300_000, { error: "Content is too long" })
    .refine((v) => v.replace(/<[^>]*>/g, "").trim().length > 0 || /<img/i.test(v), { error: "Content is required" }),
  /** ProseMirror JSON, serialised on the client (kept for re-editing) */
  contentJson: z.string().max(2_000_000).optional(),
  seoTitle: optionalText(META_TITLE_MAX),
  seoDescription: optionalText(META_DESCRIPTION_MAX),
  faq: faqSchema,
});

export const postSchema = z.object({
  /** User id of a writer. Required to publish; ignored for writers, who always sign their own posts */
  authorId: z.string().max(40),
  status: z.enum(POST_STATUSES),
  /** yyyy-mm-dd; empty = now when publishing. Not before today (checked in savePost) */
  publishedAt: z
    .string()
    .trim()
    .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), { error: "Invalid date" }),
  country: z.union([countrySchema, z.literal("")]),
  companyId: z.string().max(40),
  coverId: mediaIdSchema,
  ogImageId: mediaIdSchema,
  translations: localized(postTranslationSchema),
}).superRefine((v, ctx) => {
  if (v.status === "PUBLISHED" && !v.authorId) ctx.addIssue({ code: "custom", path: ["authorId"], message: "Choose a writer before publishing" });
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
  /** Home page only: the Companies carousel */
  carousel: z
    .object({
      items: z.array(z.object({ id: z.string().min(1).max(40), show: z.boolean() })).max(200),
      seconds: z.number({ error: "Enter a number of seconds" }).min(CAROUSEL_MIN_SECONDS, { error: `At least ${CAROUSEL_MIN_SECONDS} seconds` }).max(CAROUSEL_MAX_SECONDS, { error: `At most ${CAROUSEL_MAX_SECONDS} seconds` }),
    })
    .optional(),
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
  /** "" = the original one */
  logoId: mediaIdSchema,
  faviconId: mediaIdSchema,
});
export type SettingsInput = z.input<typeof settingsSchema>;

/* ----------------------------------------------------------------------------
 * SEO & Tracking (one key per save)
 * ------------------------------------------------------------------------- */
const metaKeys = META_FIELDS.map((f) => f.key) as [MetaKey, ...MetaKey[]];

export const siteMetaEntrySchema = z
  .object({
    key: z.enum(metaKeys),
    all: z.string().trim().max(20_000, { error: "Too long" }),
    en: z.string().trim().max(20_000, { error: "Too long" }),
    ar: z.string().trim().max(20_000, { error: "Too long" }),
  })
  .superRefine((v, ctx) => {
    const field = META_FIELDS.find((f) => f.key === v.key)!;
    for (const slot of ["all", "en", "ar"] as const) {
      const value = v[slot];
      if (!value) continue;
      if ("max" in field && value.length > field.max) {
        ctx.addIssue({ code: "custom", path: [slot], message: `At most ${field.max} characters` });
      }
      if (field.kind === "url" && !/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(value)) {
        ctx.addIssue({ code: "custom", path: [slot], message: "Enter a full address, e.g. https://brinji.com" });
      }
      if (field.kind === "image" && !/^(\/|https:\/\/)\S+$/.test(value)) {
        ctx.addIssue({ code: "custom", path: [slot], message: "Choose an image or enter /uploads/… or https://…" });
      }
    }
    if (["mainPageTitle", "defaultDescription"].includes(v.key) && !v.all && !(v.en && v.ar)) {
      ctx.addIssue({ code: "custom", path: ["all"], message: "Required: fill “All languages”, or both English and Arabic" });
    }
  });
export type SiteMetaEntryInput = z.input<typeof siteMetaEntrySchema>;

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

/* ----------------------------------------------------------------------------
 * Per-page SEO (Site content → SEO)
 * ------------------------------------------------------------------------- */
const seoText = (max: number) => z.string().trim().max(max, { error: `At most ${max} characters` });
const seoLocalized = (max: number) => z.object({ en: seoText(max), ar: seoText(max) });

export const pageSeoSchema = z.object({
  page: z.enum(SEO_PAGE_IDS),
  title: seoLocalized(META_TITLE_MAX),
  description: seoLocalized(META_DESCRIPTION_MAX),
  keywords: seoLocalized(500),
  headerTag: z.string().max(20_000, { error: "Too long" }),
  bodyTag: z.string().max(20_000, { error: "Too long" }),
  ogImageId: mediaIdSchema,
});
export type PageSeoInput = z.input<typeof pageSeoSchema>;
