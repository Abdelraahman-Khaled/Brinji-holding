import { z } from "zod";

export const COUNTRIES = ["syria", "turkiye", "uae"] as const;
export const countrySchema = z.enum(COUNTRIES, { error: "Choose a country" });

/**
 * Tidies a typed or pasted slug: spaces and underscores become single hyphens, letters are lowercased.
 * Deliberately light (unlike slugify): existing Arabic slugs pass through unchanged.
 */
export function normalizeSlug(input: string) {
  return hyphenate(input).replace(/^-+|-+$/g, "");
}

/** The same while typing: a trailing hyphen stays, so the next word can follow it */
export function hyphenate(input: string) {
  return input.toLowerCase().replace(/[\s_\u200b-\u200f\ufeff]+/g, "-").replace(/-{2,}/g, "-").replace(/^-+/, "");
}

/** URL slug: lowercase letters (any script, so Arabic slugs work), digits and single hyphens */
export const slugSchema = z
  .string()
  .max(500)
  .transform(normalizeSlug)
  .pipe(
    z
      .string()
      .min(1, { error: "Slug is required" })
      .max(120, { error: "Keep the slug under 120 characters" })
      .regex(/^[\p{Ll}\p{Lo}\p{N}]+(?:-[\p{Ll}\p{Lo}\p{N}]+)*$/u, { error: "Use lowercase letters, numbers and single hyphens only" }),
  );

/** Latin-only slug for language-neutral records (companies, partners, departments) */
export const asciiSlugSchema = z
  .string()
  .max(500)
  .transform(normalizeSlug)
  .pipe(
    z
      .string()
      .min(1, { error: "Slug is required" })
      .max(80)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "Use a-z, 0-9 and single hyphens only" }),
  );

export const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v), { error: "Enter a full URL starting with https://" });

export const requiredUrl = z
  .string()
  .trim()
  .max(500)
  .regex(/^https?:\/\/[^\s]+$/i, { error: "Enter a full URL starting with https://" });

/** id of a Media row, or "" for none */
export const mediaIdSchema = z.string().trim().max(40);

export const requiredText = (max: number, label = "This field") =>
  z.string().trim().min(1, { error: `${label} is required` }).max(max, { error: `Keep it under ${max} characters` });

export const optionalText = (max: number) => z.string().trim().max(max, { error: `Keep it under ${max} characters` });

/** Same shape for each site language */
export function localized<T extends z.ZodType>(shape: T) {
  return z.object({ en: shape, ar: shape });
}

/** Turns any title into a slug (keeps Arabic letters). */
export function slugify(input: string, { ascii = false } = {}) {
  const base = input
    .normalize("NFKD")
    .replace(/[ً-ٰٟ]/g, "") // Arabic diacritics
    .toLowerCase()
    .replace(/[’'"`]/g, "")
    .replace(ascii ? /[^a-z0-9]+/g : /[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
  return base.slice(0, ascii ? 80 : 120).replace(/-+$/, "");
}
