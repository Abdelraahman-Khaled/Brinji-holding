import { z } from "zod";

/**
 * Shared between the client form (React Hook Form) and the server action (phase b).
 * Error messages are translation keys under `form.errors.*`.
 */
export const CONTACT_TOPICS = ["general", "partnership", "supplier", "media", "careers"] as const;
export type ContactTopic = (typeof CONTACT_TOPICS)[number];

const phoneRegex = /^\+?[0-9\s\-()]{6,20}$/;

export const contactSchema = z.object({
  topic: z.enum(CONTACT_TOPICS, { error: "topic" }),
  fullName: z.string().trim().min(2, { error: "required" }).max(120, { error: "tooLong" }),
  email: z.email({ error: "email" }).trim().max(200, { error: "tooLong" }),
  phone: z
    .string()
    .trim()
    .max(20, { error: "tooLong" })
    .refine((v) => v === "" || phoneRegex.test(v), { error: "phone" }),
  message: z.string().trim().min(10, { error: "tooShort" }).max(5000, { error: "tooLong" }),
  /** honeypot: must stay empty */
  /**
   * Honeypot: hidden from people, filled in by spam bots. The server drops a message that has it; the
   * browser does not check it, so a value put there by autofill can never silently block a real person.
   * The name is meaningless on purpose: browsers autofill fields named like "website" or "url".
   */
  hpField: z.string().max(500).optional(),
  page: z.string().max(100).optional(),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
