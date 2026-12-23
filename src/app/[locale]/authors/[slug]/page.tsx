import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthorPhoto } from "@/components/site/author-photo";
import { PageHero } from "@/components/site/hero";
import { JsonLd } from "@/components/site/json-ld";
import { NewsCard } from "@/components/site/news-card";
import { Pagination } from "@/components/site/pagination";
import type { Locale } from "@/i18n/routing";
import { getAuthor, getPageCopy, getPageImages, getPosts, getSettings, type Author } from "@/lib/data";
import { getCurrentLocale } from "@/lib/locale";
import { clipText, META_DESCRIPTION_MAX } from "@/lib/meta-limits";
import { pageParam } from "@/lib/params";
import { breadcrumbSchema, profileSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { ROUTES } from "@/lib/site";

type Props = PageProps<"/[locale]/authors/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const author = await getAuthor(locale, slug);
  if (!author) return {};
  const [t, { total }] = await Promise.all([getTranslations("author"), getPosts(locale, { authorId: author.id, perPage: 9 })]);
  return buildMetadata({
    locale,
    path: `${ROUTES.authors}/${author.slug}`,
    title: author.name,
    description: clipText(author.bio || t("articlesBy", { name: author.name }), META_DESCRIPTION_MAX),
    image: author.photo,
    noIndex: total === 0, // nothing to read here yet
  });
}

async function ArticlesFor({ searchParams, ...props }: { locale: Locale; author: Author; searchParams: Props["searchParams"] }) {
  return <Articles {...props} page={pageParam(await searchParams)} />;
}

async function Articles({ locale, author, page }: { locale: Locale; author: Author; page: number }) {
  const [t, posts] = await Promise.all([getTranslations("author"), getPosts(locale, { authorId: author.id, page, perPage: 9 })]);
  if (!posts.items.length) return <p className="py-12 text-18">{t("noArticles")}</p>;
  return (
    <>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {posts.items.map((p) => (
          <NewsCard key={p.id} post={p} locale={locale} />
        ))}
      </div>
      <Pagination basePath={`${ROUTES.authors}/${author.slug}`} page={posts.page} pages={posts.pages} query={{}} />
    </>
  );
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const locale = await getCurrentLocale();
  const author = await getAuthor(locale, slug);
  if (!author) notFound();
  const [copy, images, settings, t, common] = await Promise.all([
    getPageCopy(locale),
    getPageImages(locale),
    getSettings(),
    getTranslations("author"),
    getTranslations("common"),
  ]);

  return (
    <>
      <PageHero image={images["news.heroImage"]} title={copy.news.heroTitle} as="p" />
      <main id="content" className="container-site py-16 lg:py-24">
        <header className="flex flex-col items-start gap-6 sm:flex-row sm:items-center lg:gap-10">
          <AuthorPhoto photo={author.photo} sizes="176px" className="size-32 lg:size-44" />
          <div className="max-w-[52rem]">
            <h1 className="text-40 lg:text-54">{author.name}</h1>
            {author.bio ? <p className="mt-4 text-18 leading-relaxed whitespace-pre-line text-gray-text">{author.bio}</p> : null}
          </div>
        </header>
        <section className="mt-16" aria-labelledby="articles">
          <h2 id="articles" className="border-b-2 border-teal-dark pb-1 text-34 lg:text-40">
            {t("articlesBy", { name: author.name })}
          </h2>
          <Suspense fallback={<Articles locale={locale} author={author} page={1} />}>
            <ArticlesFor locale={locale} author={author} searchParams={searchParams} />
          </Suspense>
        </section>
      </main>
      <JsonLd
        nodes={[
          profileSchema(settings, locale, author),
          breadcrumbSchema(settings, locale, [
            { name: common("home"), path: "" },
            { name: author.name, path: `${ROUTES.authors}/${author.slug}` },
          ]),
        ]}
      />
    </>
  );
}
