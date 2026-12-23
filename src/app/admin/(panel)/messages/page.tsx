import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { EmptyState, PageHeader } from "@/components/admin/page-header";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { MessageActions } from "./message-actions";

export const metadata: Metadata = { title: "Messages" };

const TOPICS: Record<string, string> = {
  general: "General enquiry",
  partnership: "Partnership",
  supplier: "Supplier / manufacturer",
  media: "Media & press",
  careers: "Careers",
};

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await requireUser("inbox");
  const sp = await searchParams;
  const unreadOnly = sp.filter === "unread";
  const messages = await prisma.contactMessage.findMany({
    where: unreadOnly ? { readAt: null } : {},
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Damascus" });

  return (
    <>
      <PageHeader title="Messages" description="Submissions from the contact forms on Contact and Partners." />
      <nav className="mb-4 flex w-fit border border-black/10 bg-white" aria-label="Filter">
        {[
          { href: "/admin/messages", label: "All", active: !unreadOnly },
          { href: "/admin/messages?filter=unread", label: "Unread", active: unreadOnly },
        ].map((f) => (
          <Link key={f.label} href={f.href} className={cn("px-4 py-2 text-[0.8125rem]", f.active ? "bg-teal-dark text-white" : "hover:bg-gray-light")}>
            {f.label}
          </Link>
        ))}
      </nav>
      {messages.length === 0 ? (
        <EmptyState title={unreadOnly ? "No unread messages" : "No messages yet"} />
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={cn("border border-black/5 bg-white p-5", !m.readAt && "border-s-4 border-s-primary")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-teal-dark">
                    {m.fullName} {!m.readAt ? <Badge className="ms-2">New</Badge> : null}
                  </p>
                  <p className="text-[0.8125rem] text-gray-text">
                    <a href={`mailto:${m.email}`} className="text-primary hover:underline">{m.email}</a>
                    {m.phone ? (
                      <>
                        {" · "}
                        <a href={`tel:${m.phone.replace(/\s/g, "")}`} dir="ltr">{m.phone}</a>
                      </>
                    ) : null}
                  </p>
                </div>
                <div className="text-end text-[0.75rem] text-gray-text">
                  <p>{fmt.format(m.createdAt)}</p>
                  <p>
                    {TOPICS[m.topic] ?? m.topic} · {m.page || "-"} · {m.locale.toUpperCase()}
                  </p>
                </div>
              </div>
              <p dir="auto" className="mt-3 whitespace-pre-line text-[0.875rem] text-[#3a3a3a]">{m.message}</p>
              <div className="mt-3 flex justify-end">
                <MessageActions id={m.id} read={!!m.readAt} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
