import { ArrowRight, Calendar, UserRound } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { PostSummary } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { ROUTES } from "@/lib/site";
import { Img } from "./img";

export async function NewsCard({ post, locale }: { post: PostSummary; locale: Locale }) {
  const t = await getTranslations("common");
  const href = `${ROUTES.news}/${post.slug}`;

  return (
    <article className="group relative flex h-full flex-col border border-teal-dark/15 bg-white shadow-[0_4px_16px_rgb(8_55_51/0.06)] focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2">
      <span aria-hidden className="block h-[3px] w-full shrink-0 bg-teal-dark" />

      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-gray-light">
        <Img
          src={post.cover}
          alt=""
          fill
          sizes="(min-width: 1024px) 420px, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-teal-dark/40 via-transparent to-transparent opacity-70"
        />
        {post.companyName ? (
          <span className="pointer-events-none absolute bottom-3 start-3 z-10 border-s-2 border-primary bg-teal-dark/92 px-3 py-1 text-[0.75rem] font-bold tracking-wide text-white backdrop-blur-[2px] lg:bottom-d-14 lg:start-d-14 lg:px-d-12 lg:py-d-5 lg:text-13">
            {post.companyName}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-6 lg:px-d-28 lg:pt-d-24 lg:pb-d-24">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.8125rem] font-medium text-gray-mid lg:text-13">
          <span className="flex items-center gap-2">
            <Calendar className="size-3.5 shrink-0 text-primary" aria-hidden />
            <time dateTime={post.publishedAt}>{formatDate(locale, post.publishedAt)}</time>
          </span>
          {post.author ? (
            <span className="flex min-w-0 items-center gap-2">
              <UserRound className="size-3.5 shrink-0 text-primary" aria-hidden />
              {post.author.slug ? (
                // above the card's own link, which covers the whole card
                <Link href={`${ROUTES.authors}/${post.author.slug}`} rel="author" className="relative z-10 truncate hover:text-primary hover:underline">
                  {post.author.name}
                </Link>
              ) : (
                <span className="truncate">{post.author.name}</span>
              )}
            </span>
          ) : null}
        </div>

        <h3 className="mt-3 line-clamp-3 text-[1.35rem] font-bold leading-[1.3] text-teal-dark lg:mt-d-12 lg:text-25 lg:leading-[1.3]">
          <Link href={href} prefetch className="after:absolute after:inset-0 focus:outline-none">
            {post.title}
          </Link>
        </h3>

        <p className="mt-2.5 line-clamp-3 text-14 leading-relaxed text-gray-text lg:mt-d-12 lg:text-16 lg:leading-[1.65]">
          {post.excerpt}
        </p>

        <div className="mt-auto pt-5 lg:pt-d-24">
          <div className="flex items-center justify-between gap-3 border-t border-gray-text/15 pt-4 lg:pt-d-14">
            <span className="text-14 font-bold text-primary lg:text-16">
              {t("readMore")}
            </span>
            <ArrowRight
              className="size-4 shrink-0 text-primary rtl:-scale-x-100"
              aria-hidden
            />
          </div>
        </div>
      </div>
    </article>
  );
}
