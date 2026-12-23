import { getTranslations } from "next-intl/server";
import { getPageSeo, getSettings } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { breadcrumbSchema, webPageSchema } from "@/lib/schema";
import { SEO_PAGES, type SeoPageId } from "@/content/page-seo";
import { JsonLd } from "./json-ld";
import { SiteTags } from "./site-tags";

const PAGE_TYPES: Partial<Record<SeoPageId, "AboutPage" | "ContactPage" | "CollectionPage">> = {
  holding: "AboutPage",
  contact: "ContactPage",
  businesses: "CollectionPage",
  partners: "CollectionPage",
  news: "CollectionPage",
  careers: "CollectionPage",
};

/** Per-page extras of the fixed pages: Site content → SEO → Custom header / body tag, and the structured data */
export async function PageTags({ page }: { page: SeoPageId }) {
  const locale = await getCurrentLocale();
  const [seo, settings, t] = await Promise.all([getPageSeo(locale, page), getSettings(), getTranslations("common")]);
  const { path } = SEO_PAGES.find((p) => p.id === page)!;
  return (
    <>
      <SiteTags html={seo.headerTag} name={`${page}-page-header`} />
      <SiteTags html={seo.bodyTag} name={`${page}-page-body`} />
      <JsonLd
        nodes={[
          webPageSchema(settings, locale, { type: PAGE_TYPES[page] ?? "WebPage", path, name: seo.title, description: seo.description }),
          ...(path ? [breadcrumbSchema(settings, locale, [{ name: t("home"), path: "" }, { name: seo.title, path }])] : []),
        ]}
      />
    </>
  );
}
