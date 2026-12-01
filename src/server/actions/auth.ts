"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { changePasswordSchema, loginSchema, profileSchema, type ChangePasswordInput, type LoginInput, type ProfileInput } from "@/lib/validations/auth";
import { invalid, prismaError, type ActionResult } from "../action-utils";

/** Only allow redirects back into the dashboard */
function safeCallback(url?: string) {
  return url && url.startsWith("/admin") && !url.startsWith("//") ? url : "/admin";
}

export async function login(input: LoginInput): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const ip = clientIp(await headers());
  const key = `login:${ip}:${parsed.data.email}`;
  const limit = rateLimit(key, 5, 15 * 60_000);
  if (!limit.ok) {
    const minutes = Math.ceil(limit.retryAfterMs / 60_000);
    return { ok: false, error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeCallback(parsed.data.callbackUrl),
    });
  } catch (err) {
    if (err instanceof AuthError) return { ok: false, error: "Wrong email or password." };
    resetRateLimit(key); // success throws NEXT_REDIRECT
    throw err;
  }
  return { ok: true };
}

export async function logout() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function changePassword(input: ChangePasswordInput): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const user = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
  if (!(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
    return { ok: false, error: "Current password is incorrect.", fieldErrors: { currentPassword: "Current password is incorrect." } };
  }
  await prisma.user.update({ where: { id: admin.id }, data: { passwordHash: await bcrypt.hash(parsed.data.newPassword, 12) } });
  return { ok: true, message: "Password updated." };
}

export async function updateProfile(input: ProfileInput): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  try {
    await prisma.user.update({ where: { id: admin.id }, data: parsed.data });
    return { ok: true, message: "Profile saved." };
  } catch (err) {
    return prismaError(err, { email: "email" });
  }
}
