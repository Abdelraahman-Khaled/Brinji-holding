import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { ROLE_INFO, ROLES } from "@/lib/roles";
import { PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatAdminDate } from "@/server/admin-data";

export const metadata: Metadata = { title: "Accounts" };

export default async function UsersPage() {
  const admin = await requireUser("admin");
  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: { id: true, name: true, email: true, role: true, active: true, lastLoginAt: true, _count: { select: { posts: true } } },
  });
  return (
    <>
      <PageHeader
        title="Accounts"
        description="Who can sign in to the dashboard, and what each person can do."
        actions={
          <Button asChild>
            <Link href="/admin/users/new">
              <Plus /> New account
            </Link>
          </Button>
        }
      />
      <div className="overflow-x-auto border border-black/5 bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Articles</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last sign-in</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>
                  <Link href={`/admin/users/${u.id}`} className="block font-semibold text-teal-dark hover:text-primary">
                    {u.name} {u.id === admin.id ? <span className="font-normal text-gray-text">(you)</span> : null}
                  </Link>
                  <span className="text-[0.8125rem] text-gray-text">{u.email}</span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{ROLE_INFO[u.role].label}</Badge>
                </TableCell>
                <TableCell>{u._count.posts || "-"}</TableCell>
                <TableCell>
                  <Badge variant={u.active ? "default" : "secondary"}>{u.active ? "Active" : "Inactive"}</Badge>
                </TableCell>
                <TableCell className="whitespace-nowrap">{formatAdminDate(u.lastLoginAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <dl className="mt-6 grid gap-x-8 gap-y-3 text-[0.8125rem] sm:grid-cols-2">
        {ROLES.map((r) => (
          <div key={r}>
            <dt className="font-semibold text-teal-dark">{ROLE_INFO[r].label}</dt>
            <dd className="text-gray-text">{ROLE_INFO[r].help}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
