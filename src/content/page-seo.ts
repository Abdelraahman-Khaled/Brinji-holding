/**
 * Per-page SEO, edited on Dashboard → Site content → SEO.
 * These are the defaults; saved values (SiteSetting "pageSeo") replace them field by field.
 * Detail pages (a news post, a job) have their own SEO fields in their forms. The search results page
 * has fixed SEO in its own file and is kept out of Google.
 */
import type { Localized, SiteImage } from "./types";
import { OG } from "./og";

const l = (en: string, ar: string): Localized => ({ en, ar });

export const PAGE_SEO_KEY = "pageSeo";

export interface SeoPageDef {
  id: string;
  title: string;
  /** Path on the site, without the language */
  path: string;
  defaults: { title: Localized; description: Localized };
  /** Branded share image for this page; without one the site-wide Default OG Image is used */
  ogImage?: SiteImage;
}

export const SEO_PAGES = [
  {
    id: "home",
    title: "Home page",
    path: "",
    defaults: {
      title: l("Brinji Holding: a holding company with a long-term vision", "برنجي القابضة: شركة قابضة برؤية طويلة الأمد"),
      description: l(
        "Family-owned holding company founded in 1998 with specialised businesses in food and beverage manufacturing, FMCG distribution, marketing and healthcare across Syria, Türkiye and the UAE.",
        "شركة عائلية قابضة تأسست عام 1998 تضم شركات متخصصة في تصنيع الأغذية والمشروبات وتوزيع السلع الاستهلاكية والتسويق والرعاية الصحية في سوريا وتركيا والإمارات.",
      ),
    },
  },
  {
    id: "holding",
    ogImage: OG.holding,
    title: "The Holding",
    path: "/the-holding",
    defaults: {
      title: l("The Holding", "الشركة القابضة"),
      description: l(
        "Discover BRINJI Holding: its history since 1998, values, vision, mission and the group structure connecting its specialised companies.",
        "تعرّف على برنجي القابضة: تاريخها منذ 1998 وقيمها ورؤيتها ورسالتها والهيكل الذي يربط شركاتها المتخصصة.",
      ),
    },
  },
  {
    id: "businesses",
    ogImage: OG.businesses,
    title: "Our Businesses",
    path: "/our-businesses",
    defaults: {
      title: l("Our Businesses", "أعمالنا"),
      description: l(
        "Eight specialised companies in food manufacturing, beverages, FMCG distribution, marketing and healthcare distribution form the BRINJI Holding group.",
        "ثماني شركات متخصصة في تصنيع الأغذية والمشروبات وتوزيع السلع الاستهلاكية والتسويق وتوزيع المنتجات الصحية تشكّل مجموعة برنجي القابضة.",
      ),
    },
  },
  {
    id: "partners",
    ogImage: OG.partners,
    title: "Partners",
    path: "/partners",
    defaults: {
      title: l("Partners", "الشركاء"),
      description: l(
        "International brands and manufacturers partnering with BRINJI Holding companies across Syria, Türkiye and the UAE.",
        "علامات تجارية ومصنّعون عالميون يتعاونون مع شركات برنجي القابضة في سوريا وتركيا والإمارات.",
      ),
    },
  },
  {
    id: "news",
    ogImage: OG.news,
    title: "News & Media",
    path: "/news",
    defaults: {
      title: l("News & Media", "الأخبار والإعلام"),
      description: l(
        "Latest stories, announcements and media from BRINJI Holding and its companies.",
        "آخر القصص والإعلانات والمواد الإعلامية من برنجي القابضة وشركاتها.",
      ),
    },
  },
  {
    id: "careers",
    ogImage: OG.careers,
    title: "Careers",
    path: "/careers",
    defaults: {
      title: l("Careers", "الوظائف"),
      description: l(
        "Join BRINJI Holding. Explore open positions across our companies in Syria, Türkiye and the UAE.",
        "انضم إلى برنجي القابضة واستكشف الوظائف الشاغرة في شركاتنا في سوريا وتركيا والإمارات.",
      ),
    },
  },
  {
    id: "contact",
    ogImage: OG.contact,
    title: "Contact",
    path: "/contact",
    defaults: {
      title: l("Contact", "تواصل معنا"),
      description: l(
        "Contact BRINJI Holding offices in Syria, the UAE and Türkiye, or send us a message.",
        "تواصل مع مكاتب برنجي القابضة في سوريا والإمارات وتركيا أو أرسل لنا رسالة.",
      ),
    },
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    path: "/legal/privacy",
    defaults: {
      title: l("Privacy Policy", "سياسة الخصوصية"),
      description: l(
        "How BRINJI Holding collects and uses the information you send through this website.",
        "كيف تجمع برنجي القابضة المعلومات التي ترسلها عبر هذا الموقع وكيف تستخدمها.",
      ),
    },
  },
  {
    id: "terms",
    title: "Terms of Service",
    path: "/legal/terms",
    defaults: {
      title: l("Terms of Service", "شروط الخدمة"),
      description: l(
        "The terms that apply when you use the BRINJI Holding website.",
        "الشروط التي تنطبق عند استخدامك موقع برنجي القابضة.",
      ),
    },
  },
  {
    id: "cookies",
    title: "Cookie notice",
    path: "/legal/cookies",
    defaults: {
      title: l("Cookie notice", "إشعار ملفات تعريف الارتباط"),
      description: l(
        "The cookies the BRINJI Holding website uses and how to manage them.",
        "ملفات تعريف الارتباط التي يستخدمها موقع برنجي القابضة وكيفية إدارتها.",
      ),
    },
  },
] as const satisfies readonly SeoPageDef[];

export type SeoPageId = (typeof SEO_PAGES)[number]["id"];
export const SEO_PAGE_IDS = SEO_PAGES.map((p) => p.id) as [SeoPageId, ...SeoPageId[]];

/** What an editor saves for one page. Empty title/description = use the default. */
export type PageSeoValue = {
  title: Localized;
  description: Localized;
  /** Comma-separated */
  keywords: Localized;
  /** Raw HTML added to this page only, for every language */
  headerTag: string;
  bodyTag: string;
  /** Media id of the share image (one for every language); "" = the page's default */
  ogImageId: string;
};

export const EMPTY_PAGE_SEO: PageSeoValue = {
  title: { en: "", ar: "" },
  description: { en: "", ar: "" },
  keywords: { en: "", ar: "" },
  headerTag: "",
  bodyTag: "",
  ogImageId: "",
};

/** Stored JSON → one complete entry per page */
export function normalizePageSeo(raw: unknown): Record<SeoPageId, PageSeoValue> {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, Partial<PageSeoValue> | undefined>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const loc = (v: unknown): Localized => {
    const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
    return { en: str(o.en), ar: str(o.ar) };
  };
  return Object.fromEntries(
    SEO_PAGES.map((p) => {
      const v = src[p.id] ?? {};
      return [p.id, { title: loc(v.title), description: loc(v.description), keywords: loc(v.keywords), headerTag: str(v.headerTag), bodyTag: str(v.bodyTag), ogImageId: str(v.ogImageId) }];
    }),
  ) as Record<SeoPageId, PageSeoValue>;
}
