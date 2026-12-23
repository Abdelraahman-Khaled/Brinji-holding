/**
 * Absolute site origin, used for metadataBase, canonical URLs, sitemap and JSON-LD.
 * Read at runtime on the server (SITE_URL), so one Docker image works for any domain.
 */
export const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Static routes shared by both locales (same path segment in en and ar). */
export const ROUTES = {
  home: "",
  holding: "/the-holding",
  businesses: "/our-businesses",
  partners: "/partners",
  news: "/news",
  careers: "/careers",
  contact: "/contact",
  search: "/search",
  /** + "/<slug>": a writer's public page (there is no list of writers) */
  authors: "/authors",
} as const;

export type RouteKey = keyof typeof ROUTES;

export const NAV_ITEMS: { key: Exclude<RouteKey, "home" | "search" | "authors">; href: string }[] = [
  { key: "holding", href: ROUTES.holding },
  { key: "businesses", href: ROUTES.businesses },
  { key: "partners", href: ROUTES.partners },
  { key: "news", href: ROUTES.news },
  { key: "careers", href: ROUTES.careers },
  { key: "contact", href: ROUTES.contact },
];
