"use client";

import Link from "next/link";
import { KeyRound, LogOut } from "lucide-react";
import { logout } from "@/server/actions/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserMenu({ name, email }: { name: string; email: string }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-3 text-start outline-none">
        <span className="hidden text-end sm:block">
          <span className="block text-[0.8125rem] font-semibold text-teal-dark">{name}</span>
          <span className="block text-[0.75rem] text-gray-text">{email}</span>
        </span>
        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-[0.8125rem] font-bold text-white">
          {initials}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/admin/account">
            <KeyRound className="size-4" /> Account & password
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void logout()}>
          <LogOut className="size-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
