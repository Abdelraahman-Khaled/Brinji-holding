import {
  Briefcase,
  Building2,
  FileUser,
  CalendarClock,
  FileText,
  Handshake,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  MapPin,
  PanelsTopLeft,
  SearchCode,
  Settings,
  Users,
  ArrowRightLeft,
  UserCog,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/lib/roles";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Shown only to roles holding this permission; the page checks it again on the server */
  permission?: Permission;
}

export const ADMIN_NAV: { title: string; items: AdminNavItem[] }[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/posts", label: "News & Media", icon: FileText, permission: "posts" },
      { href: "/admin/content", label: "Site content", icon: PanelsTopLeft, permission: "content" },
      { href: "/admin/media", label: "Media library", icon: ImageIcon, permission: "mediaLibrary" },
    ],
  },
  {
    title: "Directory",
    items: [
      { href: "/admin/companies", label: "Companies", icon: Building2, permission: "content" },
      { href: "/admin/partners", label: "Partners", icon: Handshake, permission: "content" },
      { href: "/admin/timeline", label: "Timeline", icon: CalendarClock, permission: "content" },
      { href: "/admin/offices", label: "Offices", icon: MapPin, permission: "content" },
      { href: "/admin/departments", label: "Departments", icon: Users, permission: "content" },
    ],
  },
  {
    title: "Careers",
    items: [
      { href: "/admin/jobs", label: "Jobs", icon: Briefcase, permission: "content" },
      { href: "/admin/applications", label: "Applications", icon: FileUser, permission: "inbox" },
    ],
  },
  {
    title: "Inbox & settings",
    items: [
      { href: "/admin/messages", label: "Messages", icon: Inbox, permission: "inbox" },
      { href: "/admin/seo", label: "SEO & Tracking", icon: SearchCode, permission: "admin" },
      { href: "/admin/redirects", label: "Redirects", icon: ArrowRightLeft, permission: "admin" },
      { href: "/admin/users", label: "Accounts", icon: UserCog, permission: "admin" },
      { href: "/admin/settings", label: "Settings", icon: Settings, permission: "admin" },
    ],
  },
];
