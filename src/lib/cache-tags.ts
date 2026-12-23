/** Cache tags for public data. Admin Server Actions call updateTag() with these. */
export const TAGS = {
  content: "content",
  settings: "settings",
  media: "media",
  companies: "companies",
  partners: "partners",
  timeline: "timeline",
  offices: "offices",
  departments: "departments",
  posts: "posts",
  jobs: "jobs",
  authors: "authors",
  redirects: "redirects",
} as const;

export type CacheTag = (typeof TAGS)[keyof typeof TAGS];
