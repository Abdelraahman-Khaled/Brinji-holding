import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { can, type Permission } from "@/lib/roles";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

/** The signed-in account, re-read on every call so a role change or deactivation applies at once. */
async function currentUser(): Promise<AdminUser | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true, active: true } });
  return user?.active ? { id: user.id, name: user.name, email: user.email, role: user.role } : null;
}

/**
 * Data-access guard for every dashboard page and Server Action.
 * The proxy also blocks /admin without a session, but that is only a first line: this re-checks the
 * session, that the account is still active, and that its role holds the permission.
 */
export async function requireUser(permission?: Permission): Promise<AdminUser> {
  const user = await currentUser();
  // `expired` lets the proxy show the sign-in page although the browser still has a valid session cookie
  if (!user) redirect("/admin/login?expired=1");
  if (permission && !can(user.role, permission)) redirect("/admin");
  return user;
}

/** Variant for Route Handlers: returns null instead of redirecting. */
export async function getUserWith(permission: Permission): Promise<AdminUser | null> {
  const user = await currentUser();
  return user && can(user.role, permission) ? user : null;
}
