import "server-only";
import { updateTag } from "next/cache";
import type { ZodError } from "zod";
import { Prisma } from "@/generated/prisma/client";
import type { CacheTag } from "@/lib/cache-tags";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Zod issues → { "translations.en.title": "Title is required" } (first message per path) */
export function fieldErrorsFrom(error: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function invalid(error: ZodError): ActionResult<never> {
  return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrorsFrom(error) };
}

/** Friendly messages for unique-constraint violations */
export function prismaError(err: unknown, uniqueField?: Record<string, string>): ActionResult<never> {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = JSON.stringify(err.meta ?? {});
      const fieldErrors: Record<string, string> = {};
      for (const [needle, field] of Object.entries(uniqueField ?? {})) {
        if (target.includes(needle)) fieldErrors[field] = "This value is already used by another item.";
      }
      return { ok: false, error: "This value is already used by another item.", fieldErrors };
    }
    if (err.code === "P2025") return { ok: false, error: "This item no longer exists." };
  }
  console.error(err);
  return { ok: false, error: "Something went wrong while saving. Please try again." };
}

/** Expire public caches after a write (read-your-own-writes). */
export function expire(...tags: CacheTag[]) {
  for (const tag of new Set(tags)) updateTag(tag);
}

/** "" → null for optional foreign keys */
export const nullable = (v: string | undefined | null) => (v && v.trim() !== "" ? v : null);

export const LOCALES = ["en", "ar"] as const;
