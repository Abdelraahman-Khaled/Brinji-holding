import type { Role } from "@/generated/prisma/enums";

/**
 * Dashboard roles. A permission lists the roles that hold it; pages, Server Actions and admin
 * Route Handlers check it on the server (src/lib/require-admin.ts). The sidebar only hides links.
 */
export const PERMISSIONS = {
  /** News & Media. Writers are limited to their own posts inside the actions and pages. */
  posts: ["ADMIN", "WRITER"],
  /** Site content, page SEO, companies, partners, timeline, offices, departments, jobs */
  content: ["ADMIN", "EDITOR"],
  /** Job applications (CVs) and contact messages */
  inbox: ["ADMIN", "INBOX"],
  /** Upload and choose images, edit their alt text */
  media: ["ADMIN", "EDITOR", "WRITER"],
  /** The media library page and deleting images */
  mediaLibrary: ["ADMIN", "EDITOR"],
  /** Accounts, redirects, logo, settings, tracking codes */
  admin: ["ADMIN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export const can = (role: Role, permission: Permission) => (PERMISSIONS[permission] as readonly Role[]).includes(role);

export const ROLES = ["ADMIN", "EDITOR", "WRITER", "INBOX"] as const satisfies readonly Role[];

export const ROLE_INFO: Record<Role, { label: string; help: string }> = {
  ADMIN: { label: "Admin", help: "Full access, including accounts, redirects and settings." },
  EDITOR: { label: "Editor", help: "Edits the site's pages, images, companies and jobs. No access to articles." },
  WRITER: { label: "Writer", help: "Writes and publishes their own articles, and has a public author page." },
  INBOX: { label: "Inbox", help: "Job applications (CVs) and contact messages only." },
};
