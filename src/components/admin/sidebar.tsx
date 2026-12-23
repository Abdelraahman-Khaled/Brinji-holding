"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Menu } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { Role } from "@/generated/prisma/enums";
import { can } from "@/lib/roles";
import { ADMIN_NAV } from "./nav";

function NavLinks({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const sections = ADMIN_NAV.map((s) => ({ ...s, items: s.items.filter((i) => !i.permission || can(role, i.permission)) })).filter((s) => s.items.length);
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-6 px-3 py-6">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="px-3 pb-2 text-[0.6875rem] font-semibold uppercase tracking-wider text-white/45">{section.title}</p>
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 text-[0.875rem] text-white/80 transition-colors hover:bg-white/5 hover:text-white",
                      active && "bg-primary/90 font-semibold text-white hover:bg-primary",
                    )}
                  >
                    <item.icon className="size-4 shrink-0" aria-hidden />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <a
        href="/en"
        target="_blank"
        rel="noreferrer"
        className="mx-3 mt-2 inline-flex items-center gap-2 text-[0.8125rem] text-white/60 hover:text-white"
      >
        <ExternalLink className="size-3.5" aria-hidden /> View website
      </a>
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3 px-6 py-5">
      <span className="text-20 font-bold tracking-wide text-primary" style={{ fontFamily: "var(--font-redaction)" }}>
        Brinji
      </span>
      <span className="text-[0.6875rem] uppercase tracking-[0.2em] text-white/50">Admin</span>
    </Link>
  );
}

export function AdminSidebar({ role }: { role: Role }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto bg-teal-dark lg:block">
      <Brand />
      <NavLinks role={role} />
    </aside>
  );
}

export function AdminMobileNav({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="inline-flex items-center gap-2 text-teal-dark lg:hidden" aria-label="Open menu">
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 overflow-y-auto border-0 bg-teal-dark p-0 text-white">
        <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
        <Brand />
        <NavLinks role={role} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
