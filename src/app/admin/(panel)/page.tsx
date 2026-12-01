import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, FileText, FileUser, Inbox, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatAdminDate } from "@/server/admin-data";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireAdmin();
  const [published, drafts, openJobs, newApplications, unread, messages, recentPosts] = await Promise.all([
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.post.count({ where: { status: "DRAFT" } }),
    prisma.job.count({ where: { status: "PUBLISHED" } }),
    prisma.jobApplication.count({ where: { readAt: null } }),
    prisma.contactMessage.count({ where: { readAt: null } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.post.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { translations: { where: { locale: "en" }, select: { title: true } } },
    }),
  ]);

  const stats = [
    { label: "Published posts", value: published, sub: `${drafts} draft${drafts === 1 ? "" : "s"}`, href: "/admin/posts", icon: FileText },
    { label: "Open jobs", value: openJobs, href: "/admin/jobs", icon: Briefcase },
    { label: "New applications", value: newApplications, href: "/admin/applications?filter=unread", icon: FileUser },
    { label: "Unread messages", value: unread, href: "/admin/messages", icon: Inbox },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        description="Manage the bilingual website content: posts, pages, companies and more."
        actions={
          <Button asChild>
            <Link href="/admin/posts/new">
              <Plus /> New post
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="group border border-black/5 bg-white p-5 transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between text-gray-text">
              <span className="text-[0.8125rem]">{s.label}</span>
              <s.icon className="size-4 text-primary" aria-hidden />
            </div>
            <p className="mt-3 text-34 font-bold text-teal-dark">{s.value}</p>
            {s.sub ? <p className="text-[0.75rem] text-gray-text">{s.sub}</p> : null}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="border border-black/5 bg-white">
          <header className="flex items-center justify-between border-b border-black/5 px-5 py-4">
            <h2 className="text-[0.9375rem] font-bold">Recently edited posts</h2>
            <Link href="/admin/posts" className="text-[0.8125rem] text-primary hover:underline">All posts</Link>
          </header>
          <ul className="divide-y divide-black/5">
            {recentPosts.map((p) => (
              <li key={p.id}>
                <Link href={`/admin/posts/${p.id}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-gray-light">
                  <span className="truncate text-[0.875rem] text-teal-dark">{p.translations[0]?.title ?? "(untitled)"}</span>
                  <Badge variant={p.status === "PUBLISHED" ? "default" : "secondary"}>{p.status === "PUBLISHED" ? "Published" : "Draft"}</Badge>
                </Link>
              </li>
            ))}
            {recentPosts.length === 0 ? <li className="px-5 py-8 text-center text-[0.875rem] text-gray-text">No posts yet.</li> : null}
          </ul>
        </section>

        <section className="border border-black/5 bg-white">
          <header className="flex items-center justify-between border-b border-black/5 px-5 py-4">
            <h2 className="text-[0.9375rem] font-bold">Latest messages</h2>
            <Link href="/admin/messages" className="text-[0.8125rem] text-primary hover:underline">Inbox</Link>
          </header>
          <ul className="divide-y divide-black/5">
            {messages.map((m) => (
              <li key={m.id} className="px-5 py-3">
                <div className="flex items-center justify-between gap-4">
                  <span className={`truncate text-[0.875rem] ${m.readAt ? "text-gray-text" : "font-semibold text-teal-dark"}`}>{m.fullName}</span>
                  <span className="shrink-0 text-[0.75rem] text-gray-text">{formatAdminDate(m.createdAt)}</span>
                </div>
                <p className="truncate text-[0.8125rem] text-gray-text">{m.message}</p>
              </li>
            ))}
            {messages.length === 0 ? <li className="px-5 py-8 text-center text-[0.875rem] text-gray-text">No messages yet.</li> : null}
          </ul>
        </section>
      </div>
    </>
  );
}
