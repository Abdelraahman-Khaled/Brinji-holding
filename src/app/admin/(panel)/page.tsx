import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, FileText, FileUser, Image as ImageIcon, Inbox, PanelsTopLeft, Plus, type LucideIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser, type AdminUser } from "@/lib/require-admin";
import { can } from "@/lib/roles";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { onSite, POST_STATE_BADGE, postState, scheduled } from "@/lib/publish-date";
import { formatAdminDate } from "@/server/admin-data";

export const metadata: Metadata = { title: "Dashboard" };

type Stat = { label: string; value: number; sub?: string; href: string; icon: LucideIcon };

/** Only the numbers this role works with; nothing else is queried. */
async function loadStats(user: AdminUser): Promise<Stat[]> {
  const own = user.role === "WRITER" ? { authorId: user.id } : {};
  const groups = await Promise.all([
    can(user.role, "posts")
      ? Promise.all([prisma.post.count({ where: { ...own, ...onSite() } }), prisma.post.count({ where: { ...own, ...scheduled() } }), prisma.post.count({ where: { ...own, status: "DRAFT" } })]).then(
          ([published, waiting, drafts]): Stat[] => [
            { label: "Published posts", value: published, sub: `${waiting ? `${waiting} scheduled, ` : ""}${drafts} draft${drafts === 1 ? "" : "s"}`, href: "/admin/posts", icon: FileText },
          ],
        )
      : [],
    can(user.role, "content")
      ? prisma.job.count({ where: { status: "PUBLISHED" } }).then((value): Stat[] => [{ label: "Open jobs", value, href: "/admin/jobs", icon: Briefcase }])
      : [],
    user.role === "EDITOR"
      ? prisma.media.count().then((value): Stat[] => [{ label: "Images in the library", value, href: "/admin/media", icon: ImageIcon }])
      : [],
    can(user.role, "inbox")
      ? Promise.all([prisma.jobApplication.count({ where: { readAt: null } }), prisma.contactMessage.count({ where: { readAt: null } })]).then(
          ([applications, unread]): Stat[] => [
            { label: "New applications", value: applications, href: "/admin/applications?filter=unread", icon: FileUser },
            { label: "Unread messages", value: unread, href: "/admin/messages", icon: Inbox },
          ],
        )
      : [],
  ]);
  return groups.flat();
}

const INTRO = {
  ADMIN: "Manage the bilingual website content: posts, pages, companies and more.",
  EDITOR: "Edit the website's pages, images, companies and jobs.",
  WRITER: "Write and publish your articles.",
  INBOX: "Job applications and contact messages from the website.",
} as const;

export default async function DashboardPage() {
  const user = await requireUser();
  const stats = await loadStats(user);

  return (
    <>
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        description={INTRO[user.role]}
        actions={
          can(user.role, "posts") ? (
            <Button asChild>
              <Link href="/admin/posts/new">
                <Plus /> New post
              </Link>
            </Button>
          ) : user.role === "EDITOR" ? (
            <Button asChild>
              <Link href="/admin/content">
                <PanelsTopLeft /> Edit site content
              </Link>
            </Button>
          ) : null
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
        {can(user.role, "posts") ? <RecentPosts user={user} /> : null}
        {can(user.role, "inbox") ? <LatestMessages /> : null}
      </div>
    </>
  );
}

async function RecentPosts({ user }: { user: AdminUser }) {
  const posts = await prisma.post.findMany({
    where: user.role === "WRITER" ? { authorId: user.id } : {},
    orderBy: { updatedAt: "desc" },
    take: 5,
    include: { translations: { where: { locale: "en" }, select: { title: true } } },
  });
  return (
    <section className="border border-black/5 bg-white">
      <header className="flex items-center justify-between border-b border-black/5 px-5 py-4">
        <h2 className="text-[0.9375rem] font-bold">Recently edited posts</h2>
        <Link href="/admin/posts" className="text-[0.8125rem] text-primary hover:underline">All posts</Link>
      </header>
      <ul className="divide-y divide-black/5">
        {posts.map((p) => (
          <li key={p.id}>
            <Link href={`/admin/posts/${p.id}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-gray-light">
              <span className="truncate text-[0.875rem] text-teal-dark">{p.translations[0]?.title ?? "(untitled)"}</span>
              <Badge variant={POST_STATE_BADGE[postState(p)].variant}>{POST_STATE_BADGE[postState(p)].label}</Badge>
            </Link>
          </li>
        ))}
        {posts.length === 0 ? <li className="px-5 py-8 text-center text-[0.875rem] text-gray-text">No posts yet.</li> : null}
      </ul>
    </section>
  );
}

async function LatestMessages() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 });
  return (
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
  );
}
