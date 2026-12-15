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
  type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_NAV: { title: string; items: AdminNavItem[] }[] = [
  {
    title: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/posts", label: "News & Media", icon: FileText },
      { href: "/admin/content", label: "Site content", icon: PanelsTopLeft },
      { href: "/admin/media", label: "Media library", icon: ImageIcon },
    ],
  },
  {
    title: "Directory",
    items: [
      { href: "/admin/companies", label: "Companies", icon: Building2 },
      { href: "/admin/partners", label: "Partners", icon: Handshake },
      { href: "/admin/timeline", label: "Timeline", icon: CalendarClock },
      { href: "/admin/offices", label: "Offices", icon: MapPin },
      { href: "/admin/departments", label: "Departments", icon: Users },
    ],
  },
  {
    title: "Careers",
    items: [
      { href: "/admin/jobs", label: "Jobs", icon: Briefcase },
      { href: "/admin/applications", label: "Applications", icon: FileUser },
    ],
  },
  {
    title: "Inbox & settings",
    items: [
      { href: "/admin/messages", label: "Messages", icon: Inbox },
      { href: "/admin/seo", label: "SEO & Tracking", icon: SearchCode },
      { href: "/admin/settings", label: "Settings", icon: Settings },
    ],
  },
];
