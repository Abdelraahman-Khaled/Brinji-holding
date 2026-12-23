import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { countryLabel, formatAdminDate } from "@/server/admin-data";
import { onSite, POST_STATE_BADGE, postState, scheduled } from "@/lib/publish-date";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "News & Media" };

const FILTERS = [
  { value: "", label: "All" },
  { value: "PUBLISHED", label: "Published" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "DRAFT", label: "Drafts" },
] as const;

const whereStatus = { PUBLISHED: onSite, SCHEDULED: scheduled, DRAFT: () => ({ status: "DRAFT" as const }) };

export default async function PostsPage({ searchParams }: PageProps<"/admin/posts">) {
  const user = await requireUser("posts");
  const sp = await searchParams;
  const status = sp.status === "PUBLISHED" || sp.status === "SCHEDULED" || sp.status === "DRAFT" ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";

  const posts = await prisma.post.findMany({
    where: {
      ...(user.role === "WRITER" ? { authorId: user.id } : {}),
      ...(status ? whereStatus[status]() : {}),
      ...(q ? { translations: { some: { title: { contains: q, mode: "insensitive" } } } } : {}),
    },
    orderBy: [{ updatedAt: "desc" }],
    take: 200,
    include: {
      translations: { select: { locale: true, title: true, slug: true } },
      cover: { select: { path: true } },
      company: { select: { name: true } },
      author: { select: { name: true } },
    },
  });

  return (
    <>
      <PageHeader
        title="News & Media"
        description="Blog posts in English and Arabic. Drafts are never shown on the website; scheduled posts appear on their publish date."
        actions={
          <Button asChild>
            <Link href="/admin/posts/new">
              <Plus /> New post
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <nav className="flex border border-black/10 bg-white" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <Link
              key={f.value}
              href={{ pathname: "/admin/posts", query: { ...(f.value ? { status: f.value } : {}), ...(q ? { q } : {}) } }}
              className={cn("px-4 py-2 text-[0.8125rem]", (status ?? "") === f.value ? "bg-teal-dark text-white" : "hover:bg-gray-light")}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        <form className="ms-auto flex gap-2" action="/admin/posts">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <Input name="q" defaultValue={q} placeholder="Search titles" className="w-56 bg-white" />
          <Button type="submit" variant="outline">Search</Button>
        </form>
      </div>

      {posts.length === 0 ? (
        <EmptyState title="No posts found">
          <Link href="/admin/posts/new" className="text-primary underline">Write the first post</Link>
        </EmptyState>
      ) : (
        <div className="overflow-x-auto border border-black/5 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Cover</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Publish date</TableHead>
                <TableHead>Updated</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {posts.map((p) => {
                const en = p.translations.find((t) => t.locale === "en");
                const state = POST_STATE_BADGE[postState(p)];
                const ar = p.translations.find((t) => t.locale === "ar");
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="relative h-10 w-16 overflow-hidden bg-gray-light">
                        {p.cover ? <Image src={p.cover.path} alt="" fill sizes="64px" className="object-cover" /> : null}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-md">
                      <Link href={`/admin/posts/${p.id}`} className="block font-semibold text-teal-dark hover:text-primary">
                        {en?.title || "(no English title)"}
                      </Link>
                      <span dir="rtl" className="block truncate text-[0.8125rem] text-gray-text">{ar?.title || "-"}</span>
                    </TableCell>
                    <TableCell>{p.author?.name ?? "-"}</TableCell>
                    <TableCell>{p.company?.name ?? "-"}</TableCell>
                    <TableCell>{countryLabel(p.country)}</TableCell>
                    <TableCell>
                      <Badge variant={state.variant}>{state.label}</Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{formatAdminDate(p.publishedAt)}</TableCell>
                    <TableCell className="whitespace-nowrap">{formatAdminDate(p.updatedAt)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
