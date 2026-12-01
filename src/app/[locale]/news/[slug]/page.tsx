import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/site/hero";
import { Img } from "@/components/site/img";
import { NewsCard } from "@/components/site/news-card";
import { Reveal } from "@/components/site/reveal";
import { Link } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { getPageCopy, getPageImages, getPostBySlug, getPosts } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getCurrentLocale } from "@/lib/locale";
import { buildMetadata, localeUrl } from "@/lib/seo";
import { ROUTES, SITE_URL } from "@/lib/site";

function postPaths(slugs: Record<(typeof locales)[number], string>) {
  return Object.fromEntries(locales.map((l) => [l, `${ROUTES.news}/${slugs[l]}`])) as Record<(typeof locales)[number], string>;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const post = await getPostBySlug(locale, slug);
  if (!post) return {};
  return buildMetadata({
    locale,
    path: postPaths(post.slugs),
    title: post.seoTitle,
    description: post.seoDescription,
    image: post.ogImage,
    type: "article",
    publishedTime: post.publishedAt,
  });
}

export default async function PostPage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const post = await getPostBySlug(locale, slug);
  if (!post) notFound();

  const [copy, images, t, related] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getTranslations("common"),
    getPosts(locale, { perPage: 4 }),
  ]);
  const others = related.items.filter((p) => p.id !== post.id).slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.seoDescription,
    datePublished: post.publishedAt,
    inLanguage: locale,
    image: [new URL(post.ogImage.src, SITE_URL).toString()],
    mainEntityOfPage: localeUrl(locale, postPaths(post.slugs)[locale]),
    publisher: { "@type": "Organization", name: "Brinji Holding", logo: { "@type": "ImageObject", url: `${SITE_URL}/images/brand/brinji-logo.webp` } },
  };

  return (
    <>
      <PageHero image={images["news.heroImage"]} title={copy.news.heroTitle} as="p" />
      <main id="content" className="py-16 lg:py-24">
        <article className="container-site max-w-[52rem]">
          <Link href={ROUTES.news} className="inline-flex min-h-6 items-center gap-2 text-14 text-primary hover:underline">
            <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
            {t("backToNews")}
          </Link>
          <Reveal>
            <p className="mt-10 text-14 text-gray-text">
              <time dateTime={post.publishedAt}>{formatDate(locale, post.publishedAt)}</time>
              {post.companySlug ? (
                <>
                  {" · "}
                  <Link href={`${ROUTES.businesses}/${post.companySlug}`} className="text-primary hover:underline">
                    {post.companyName}
                  </Link>
                </>
              ) : null}
            </p>
            <h1 className="mt-3 text-40 lg:text-54">{post.title}</h1>
            <p className="mt-5 text-18 leading-relaxed text-teal-dark">{post.excerpt}</p>
          </Reveal>
          <div className="relative mt-10 aspect-[372/316] max-h-[34rem] w-full overflow-hidden bg-gray-light sm:aspect-[16/10]">
            <Img src={post.cover} alt={post.title} fill priority sizes="(min-width: 832px) 832px, 100vw" className="object-cover" />
          </div>
          <div className="prose-brand mt-10" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
        </article>

        {others.length > 0 ? (
          <section className="mt-20 bg-gray-light py-16 lg:py-20" aria-labelledby="related">
            <div className="container-site">
              <h2 id="related" className="border-b-2 border-teal-dark pb-1 text-34 lg:text-40">
                {t("relatedNews")}
              </h2>
              <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((p) => (
                  <NewsCard key={p.id} post={p} locale={locale} />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
