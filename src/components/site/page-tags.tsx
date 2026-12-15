import { getPageSeo } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import type { SeoPageId } from "@/content/page-seo";
import { SiteTags } from "./site-tags";

/** Site content → SEO → Custom header / body tag, for this page only */
export async function PageTags({ page }: { page: SeoPageId }) {
  const locale = await getCurrentLocale();
  const seo = await getPageSeo(locale, page);
  return (
    <>
      <SiteTags html={seo.headerTag} name={`${page}-page-header`} />
      <SiteTags html={seo.bodyTag} name={`${page}-page-body`} />
    </>
  );
}
