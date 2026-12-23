import type { Metadata } from "next";
import Link from "next/link";
import { FileText, SearchCode } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { loadCarousel, loadPageSeo, loadSiteMeta } from "@/lib/data";
import { arrangeCarousel, CAROUSEL_DEFAULT_SECONDS } from "@/content/carousel";
import { metaFor } from "@/lib/site-meta";
import { OG } from "@/content/og";
import { cn } from "@/lib/utils";
import { BLOCK_GROUPS, IMAGE_BLOCKS, TEXT_BLOCKS } from "@/content/blocks";
import { SEO_PAGES } from "@/content/page-seo";
import { images } from "@/content/images.generated";
import { can } from "@/lib/roles";
import { previewSite, toMediaItem } from "@/server/admin-data";
import { ContentEditor, type CarouselView, type GroupView } from "./content-editor";
import { SeoEditor, type SeoPageView } from "./seo-editor";

export const metadata: Metadata = { title: "Site content" };

const TABS = [
  { id: "content", label: "Page content", icon: FileText, description: "The words and pictures on each page." },
  { id: "seo", label: "SEO", icon: SearchCode, description: "Each page's title, description and keywords for Google, plus custom tags." },
] as const;

export default async function ContentPage({ searchParams }: PageProps<"/admin/content">) {
  const user = await requireUser("content");
  const { page, tab: tabParam } = await searchParams;
  const tab = tabParam === "seo" ? "seo" : "content";
  const initialPage = typeof page === "string" ? page : undefined;

  return (
    <>
      <PageHeader
        title="Site content"
        description="Pick a page on the left, edit the English and Arabic side by side, then press Save: the website updates straight away."
      />
      <nav aria-label="Site content sections" className="mb-6 flex flex-wrap gap-2 border-b border-black/10">
        {TABS.map((t) => {
          const active = t.id === tab;
          return (
            <Link
              key={t.id}
              href={`/admin/content?tab=${t.id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "-mb-px inline-flex items-center gap-2 border-b-[3px] border-transparent px-4 py-2.5 text-[0.9375rem] text-gray-text transition-colors hover:text-teal-dark",
                active && "border-primary font-bold text-teal-dark",
              )}
              title={t.description}
            >
              <t.icon className="size-4" aria-hidden /> {t.label}
            </Link>
          );
        })}
      </nav>
      {tab === "seo" ? <SeoTab initialPage={initialPage} canEditCode={can(user.role, "admin")} /> : <ContentTab initialPage={initialPage} />}
    </>
  );
}

async function ContentTab({ initialPage }: { initialPage?: string }) {
  const [rows, companies, carousel, designMedia] = await Promise.all([
    prisma.contentBlock.findMany({
      include: { media: { select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true } } },
    }),
    prisma.company.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      select: { id: true, name: true, logo: { select: { path: true } }, translations: { where: { locale: "en" }, select: { activity: true } } },
    }),
    loadCarousel(),
    // design images registered in the media library: their alt text applies while the original is shown
    prisma.media.findMany({
      where: { path: { in: IMAGE_BLOCKS.map((b) => images[b.defaultImage].src) } },
      select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true },
    }),
  ]);
  const designByPath = new Map(designMedia.map((m) => [m.path, m]));
  const carouselView: CarouselView = {
    companies: arrangeCarousel(companies, carousel).map((c) => ({
      id: c.id,
      name: c.name,
      logo: c.logo?.path ?? null,
      activity: c.translations[0]?.activity ?? "",
      show: c.show,
    })),
    seconds: carousel?.seconds ?? CAROUSEL_DEFAULT_SECONDS,
  };
  const find = (key: string, locale: "en" | "ar") => rows.find((r) => r.key === key && r.locale === locale);

  const groups: GroupView[] = BLOCK_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    texts: TEXT_BLOCKS.filter((b) => b.group === g.id).map((b) => ({
      key: b.key,
      label: b.label,
      kind: b.kind,
      defaults: b.defaults,
      values: { en: find(b.key, "en")?.value || b.defaults.en, ar: find(b.key, "ar")?.value || b.defaults.ar },
    })),
    images: IMAGE_BLOCKS.filter((b) => b.group === g.id).map((b) => ({
      key: b.key,
      label: b.label,
      defaultSrc: images[b.defaultImage].src,
      defaultMedia: toMediaItem(designByPath.get(images[b.defaultImage].src)),
      values: { en: find(b.key, "en")?.mediaId ?? "", ar: find(b.key, "ar")?.mediaId ?? "" },
      media: { en: toMediaItem(find(b.key, "en")?.media), ar: toMediaItem(find(b.key, "ar")?.media) },
    })),
    ...(g.id === "home" ? { carousel: carouselView } : {}),
  })).filter((g) => g.texts.length || g.images.length);

  return <ContentEditor groups={groups} initialPage={initialPage} />;
}

async function SeoTab({ initialPage, canEditCode }: { initialPage?: string; canEditCode: boolean }) {
  const [saved, site, meta] = await Promise.all([loadPageSeo(), previewSite(), loadSiteMeta()]);
  const ogIds = Object.values(saved).map((v) => v.ogImageId).filter(Boolean);
  const ogMedia = ogIds.length ? await prisma.media.findMany({ where: { id: { in: ogIds } } }) : [];
  // Pages without their own share image use the one from SEO & Tracking (Default OG Image)
  const siteDefaultOg = metaFor(meta.defaultOgImage, "en") || OG.default.src;
  const pages: SeoPageView[] = SEO_PAGES.map((def) => {
    const v = saved[def.id];
    const own: { src: string } | undefined = "ogImage" in def ? def.ogImage : undefined;
    const or = (value: { en: string; ar: string }, d: { en: string; ar: string }) => ({ en: value.en || d.en, ar: value.ar || d.ar });
    return {
      def,
      values: {
        page: def.id,
        title: or(v.title, def.defaults.title),
        description: or(v.description, def.defaults.description),
        keywords: v.keywords,
        headerTag: canEditCode ? v.headerTag : "",
        bodyTag: canEditCode ? v.bodyTag : "",
        ogImageId: v.ogImageId,
      },
      ogImage: toMediaItem(ogMedia.find((m) => m.id === v.ogImageId) ?? null),
      defaultOg: own ? { src: own.src, from: "page" } : { src: siteDefaultOg, from: "site" },
    };
  });
  return <SeoEditor pages={pages} site={site} canEditCode={canEditCode} initialPage={initialPage} />;
}
