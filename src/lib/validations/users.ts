import { z } from "zod";
import { ROLES } from "@/lib/roles";
import { localized, mediaIdSchema, optionalText } from "./common";
import { newPasswordSchema } from "./auth";

const authorText = localized(z.object({ name: optionalText(80), bio: optionalText(1200) }));
type AuthorText = z.output<typeof authorText>;

function requireAuthorNames(translations: AuthorText, ctx: z.RefinementCtx) {
  for (const locale of ["en", "ar"] as const) {
    if (translations[locale].name.length < 2) {
      ctx.addIssue({ code: "custom", path: ["translations", locale, "name"], message: "A writer needs a name in both languages" });
    }
  }
}

/** Create and edit form of an account. The password is required for a new account only (checked in saveUser). */
export const userSchema = z
  .object({
    name: z.string().trim().min(2, { error: "Name is required" }).max(80),
    email: z.email({ error: "Enter a valid email" }).trim().toLowerCase().max(200),
    role: z.enum(ROLES),
    active: z.boolean(),
    password: z.union([z.literal(""), newPasswordSchema]),
    photoId: mediaIdSchema,
    translations: authorText,
  })
  .superRefine((v, ctx) => {
    if (v.role === "WRITER") requireAuthorNames(v.translations, ctx);
  });
export type UserInput = z.input<typeof userSchema>;

/** A writer's own public details (Account page) */
export const authorProfileSchema = z
  .object({ photoId: mediaIdSchema, translations: authorText })
  .superRefine((v, ctx) => requireAuthorNames(v.translations, ctx));
export type AuthorProfileInput = z.input<typeof authorProfileSchema>;

export const EMPTY_USER: UserInput = {
  name: "",
  email: "",
  role: "WRITER",
  active: true,
  password: "",
  photoId: "",
  translations: { en: { name: "", bio: "" }, ar: { name: "", bio: "" } },
};
