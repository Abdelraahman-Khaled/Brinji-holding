import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/hero";
import { legalPages, type LegalPageKey } from "@/content/pages";
import { getLegalPage, getPageImages, getPageSeo } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { PageTags } from "@/components/site/page-tags";
import { buildMetadata } from "@/lib/seo";

const KEYS = Object.keys(legalPages) as LegalPageKey[];

function isLegalKey(value: string): value is LegalPageKey {
  return (KEYS as string[]).includes(value);
}

export function generateStaticParams() {
  return KEYS.map((page) => ({ page }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/legal/[page]">): Promise<Metadata> {
  const { page } = await params;
  if (!isLegalKey(page)) return {};
  const locale = await getCurrentLocale();
  const seo = await getPageSeo(locale, page);
  return buildMetadata({
    locale,
    path: `/legal/${page}`,
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    image: seo.image,
  });
}

export default async function LegalPage({ params }: PageProps<"/[locale]/legal/[page]">) {
  const { page } = await params;
  if (!isLegalKey(page)) notFound();
  const locale = await getCurrentLocale();
  const [content, images] = await Promise.all([getLegalPage(locale, page), getPageImages(locale)]);

  return (
    <>
      <PageTags page={page} />
      <PageHero image={images[`legal.${page}.heroImage`]} title={content.title} titleSize="md" />
      <main id="content" className="container-site max-w-[52rem] py-16 lg:py-24">
        <div className="prose-brand" dangerouslySetInnerHTML={{ __html: content.body }} />
      </main>
    </>
  );
}
