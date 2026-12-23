import { z } from "zod";

export const loginSchema = z.object({
  email: z.email({ error: "Enter a valid email" }).trim().toLowerCase().max(200),
  password: z.string().min(1, { error: "Password is required" }).max(200),
  callbackUrl: z.string().max(300).optional(),
});
export type LoginInput = z.input<typeof loginSchema>;

export const newPasswordSchema = z
  .string()
  .min(10, { error: "Use at least 10 characters" })
  .max(200)
  .regex(/[A-Za-z]/, { error: "Include at least one letter" })
  .regex(/[0-9]/, { error: "Include at least one number" });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { error: "Enter your current password" }).max(200),
    newPassword: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], error: "Passwords do not match" });
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2, { error: "Name is required" }).max(80),
  email: z.email({ error: "Enter a valid email" }).trim().toLowerCase().max(200),
});
export type ProfileInput = z.input<typeof profileSchema>;
