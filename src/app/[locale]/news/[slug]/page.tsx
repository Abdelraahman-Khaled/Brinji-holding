import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ArticleToc, MobileToc } from "@/components/site/article-toc";
import { AuthorPhoto } from "@/components/site/author-photo";
import { PageHero } from "@/components/site/hero";
import { Img } from "@/components/site/img";
import { Faq } from "@/components/site/faq";
import { JsonLd } from "@/components/site/json-ld";
import { NewsCard } from "@/components/site/news-card";
import { Reveal } from "@/components/site/reveal";
import { Link } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";
import { getPageCopy, getPageImages, getPostBySlug, getPosts, getSettings } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getCurrentLocale } from "@/lib/locale";
import { articleSchema, faqSchema, breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";
import { cn } from "@/lib/utils";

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
    modifiedTime: post.updatedAt,
    author: post.author?.name,
  });
}

export default async function PostPage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const post = await getPostBySlug(locale, slug);
  if (!post) notFound();

  const [copy, images, t, related, settings] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getTranslations("common"),
    getPosts(locale, { perPage: 4 }),
    getSettings(),
  ]);
  const others = related.items.filter((p) => p.id !== post.id).slice(0, 3);

  const hasToc = post.toc.length >= 2;
  const toc = post.faq.length ? [...post.toc, { id: "faq", text: t("faq") }] : post.toc;

  return (
    <>
      <PageHero image={images["news.heroImage"]} title={copy.news.heroTitle} as="p" />
      <main id="content" className="py-16 lg:py-24">
        {/* The table of contents comes first, so it is on the left in English and on the right in Arabic */}
        <div className={cn("container-site", hasToc ? "lg:grid lg:grid-cols-[minmax(0,18rem)_minmax(0,52rem)] lg:justify-center lg:gap-16" : "max-w-[52rem]")}>
          {hasToc ? (
            <aside className="hidden lg:block">
              <ArticleToc items={toc} title={t("toc")} />
            </aside>
          ) : null}
          <article className="min-w-0">
            <Link href={ROUTES.news} className="inline-flex min-h-6 items-center gap-2 text-14 text-primary hover:underline">
              <ArrowLeft className="size-4 rtl:-scale-x-100" aria-hidden />
              {t("backToNews")}
            </Link>
            <Reveal>
              {post.companyName ? <p className="mt-10 text-14 text-primary">{post.companyName}</p> : null}
              <h1 className={cn("text-40 lg:text-54", post.companyName ? "mt-3" : "mt-10")}>{post.title}</h1>
              <div className="mt-5 flex items-center gap-3 text-14 text-gray-text">
                {post.author ? <AuthorPhoto photo={post.author.photo} sizes="48px" className="size-12" /> : null}
                <div>
                  {post.author ? (
                    <p className="text-16 font-bold text-teal-dark">
                      {post.author.slug ? (
                        <Link href={`${ROUTES.authors}/${post.author.slug}`} rel="author" className="hover:text-primary hover:underline">
                          {post.author.name}
                        </Link>
                      ) : (
                        post.author.name
                      )}
                    </p>
                  ) : null}
                  <time dateTime={post.publishedAt}>{formatDate(locale, post.publishedAt)}</time>
                </div>
              </div>
              <p className="mt-5 text-18 leading-relaxed text-teal-dark">{post.excerpt}</p>
            </Reveal>
            <div className="relative mt-10 aspect-[372/316] max-h-[34rem] w-full overflow-hidden bg-gray-light sm:aspect-[16/10]">
              <Img src={post.cover} alt={post.title} fill sizes="(min-width: 832px) 832px, 100vw" className="object-cover" />
            </div>
            {hasToc ? <MobileToc items={toc} title={t("toc")} /> : null}
            <div className="prose-brand mt-10" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
            {post.faq.length ? <Faq id="faq" title={t("faq")} items={post.faq} /> : null}
          </article>
        </div>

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
      <JsonLd
        nodes={[
          articleSchema(settings, locale, post),
          ...(post.faq.length ? [faqSchema(locale, post.faq)] : []),
          breadcrumbSchema(settings, locale, [
            { name: t("home"), path: "" },
            { name: copy.news.heroTitle, path: ROUTES.news },
            { name: post.title, path: postPaths(post.slugs)[locale] },
          ]),
        ]}
      />
    </>
  );
}
