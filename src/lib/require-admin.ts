import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
}

/**
 * Data-access guard for every admin page, Server Action and admin Route Handler.
 * The proxy also blocks /admin without a session, but that is only a first line:
 * this re-checks the session and that the account still exists.
 */
export async function requireAdmin(): Promise<AdminUser> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) redirect("/admin/login");
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true } });
  if (!user) redirect("/admin/login");
  return user;
}

/** Variant for Route Handlers: returns null instead of redirecting. */
export async function getAdmin(): Promise<AdminUser | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  return prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true } });
}
