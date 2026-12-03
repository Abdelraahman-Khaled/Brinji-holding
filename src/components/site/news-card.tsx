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
  // XD card (design px; 458×764 in the XD, now one third of the content column): photo 372:316 at 43/33 · title baseline 407 · excerpt baseline 591 · Read More baseline 722, end-aligned
  return (
    <article className="group relative flex h-full flex-col bg-white p-6 shadow-[3px_3px_3px_rgb(0_0_0/0.16)] transition-shadow duration-300 hover:shadow-[0_10px_30px_rgb(0_0_0/0.14)] lg:min-h-d-730 lg:px-d-43 lg:pt-d-33 lg:pb-d-34">
      <div className="relative aspect-[372/316] overflow-hidden bg-gray-light">
        <Img
          src={post.cover}
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 90vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      {/* the XD card has no visible date: keep it for screen readers */}
      <time dateTime={post.publishedAt} className="sr-only">
        {formatDate(locale, post.publishedAt)}
      </time>
      <h3 className="mt-5 text-34 leading-[1.15] lg:mt-d-10 lg:line-clamp-3 lg:text-54 lg:leading-d-64">
        <Link href={href} className="after:absolute after:inset-0">
          {post.title}
        </Link>
      </h3>
      <p className="mt-3 line-clamp-3 text-14 leading-relaxed lg:mt-d-22 lg:line-clamp-4 lg:text-20 lg:leading-d-24">{post.excerpt}</p>
      <span className="mt-auto self-end pt-8 text-21 italic text-primary underline decoration-primary/60 underline-offset-4 lg:pt-d-24 lg:text-24 lg:leading-d-24 lg:decoration-primary lg:decoration-1 lg:underline-offset-[calc(var(--u)*7)]">
        {t("readMore")}
      </span>
    </article>
  );
}
