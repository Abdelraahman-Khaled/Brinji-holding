import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ImageName } from "@/content/images.generated";
import type { SiteImage } from "@/content/types";
import { getSettings, type TimelineItem } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Img, resolveImage } from "./img";
import { NavBar } from "./nav-bar";
import { UtilityBar } from "./utility-bar";
import { HeroTiles } from "./hero-tiles";
import { FadeIn, HeroTitle } from "./motion";

async function HeroLogo() {
  const [t, { logo }] = await Promise.all([getTranslations("meta"), getSettings()]);
  // The original logo sets the layout; another one may be taller, so its height is limited
  const custom = logo.src !== resolveImage("brand/brinji-logo").src;
  return (
    <Link
      href="/"
      aria-label={t("siteName")}
      className={cn(
        "relative z-10 mx-auto block w-[min(72vw,380px)]",
        "lg:absolute lg:start-[5.7%] lg:top-1/2 lg:mx-0 lg:w-[33.3%] lg:max-w-[640px] lg:-translate-y-[42%]",
      )}
    >
      {/* fully visible from the first paint (it is the hero's main image); only the scale/slide animates */}
      <FadeIn scale={0.97} y={10} fromOpacity={1}>
        <Img
          src={logo}
          alt={t("siteName")}
          loading="eager"
          sizes="(min-width: 1024px) 33vw, 72vw"
          className={cn("h-auto w-full", custom && "max-h-40 object-contain lg:max-h-[min(20rem,40svh)] lg:object-left lg:rtl:object-right")}
        />
      </FadeIn>
    </Link>
  );
}

/** The navigation bar with the logo from Settings */
async function SiteNav() {
  return <NavBar logo={(await getSettings()).logo} />;
}

/** Hero title position per page, from the XD artboards (design px): rule start x, title baseline y. */
export interface HeroTitleLayout {
  start: number;
  baseline: number;
  /** space between the title line and the gold rule (XD: 13 single-line titles, 0 two-line) */
  ruleGap?: number;
  /** extra indent of the title text from the rule start */
  inset?: number;
}

export const HERO_TITLE = {
  default: { start: 1315, baseline: 391 },
  holding: { start: 1315, baseline: 391 },
  news: { start: 1316, baseline: 391 },
  contact: { start: 1523, baseline: 391 },
  careers: { start: 1523, baseline: 436, inset: 11 },
  partners: { start: 1194, baseline: 399, ruleGap: 0 },
} satisfies Record<string, HeroTitleLayout>;

/**
 * Hero colour layers per page, read from the XD artboards (design px on the 1920×937 hero):
 * - x / w / h: where the photo sits (each photo is the XD original cropped to the visible hero area);
 * - opacity: the photo layer's opacity;
 * - under: what the photo sits on (the white artboard, or the #033934 base on The Holding);
 * - multiply: a full #033934 layer in multiply mode over the whole hero;
 * - gradient: the #083733 layer on the left ("standard": 970px wide at 70%, "contact": 1198px at 100%).
 */
export interface HeroArt {
  x: number;
  w: number;
  h: number;
  opacity: number;
  under: "white" | "teal";
  multiply: boolean;
  gradient: "standard" | "contact" | null;
}

export const HERO_ART = {
  default: { x: 0, w: 1920, h: 944, opacity: 0.43, under: "white", multiply: true, gradient: "standard" },
  holding: { x: 246, w: 1674, h: 944, opacity: 0.348, under: "teal", multiply: false, gradient: null },
  news: { x: 0, w: 1920, h: 944, opacity: 0.427, under: "white", multiply: true, gradient: "standard" },
  careers: { x: 0, w: 1920, h: 944, opacity: 0.49, under: "white", multiply: true, gradient: "standard" },
  contact: { x: 541, w: 1379, h: 944, opacity: 1, under: "white", multiply: true, gradient: "contact" },
  partners: { x: 290, w: 1630, h: 944, opacity: 1, under: "white", multiply: true, gradient: "standard" },
} satisfies Record<string, HeroArt>;

/** smoothstep: soft start and soft end, so a fade never shows a visible edge */
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * Eased fade from `from` (solid up to there) to fully transparent at 100%, as CSS gradient stops.
 * `color(a)` returns the colour at alpha a.
 */
function easedStops(from: number, color: (a: number) => string, steps = 10) {
  const out = [`${color(1)} 0%`, `${color(1)} ${from}%`];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    out.push(`${color(1 - ease(t))} ${(from + (100 - from) * t).toFixed(1)}%`);
  }
  return out.join(", ");
}

/** Mask that fades a photo in from its leading edge over the first `span`% of its width (eased). */
function edgeMask(span: number, steps = 10) {
  const stops = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return `rgb(0 0 0 / ${ease(t).toFixed(3)}) ${(span * t).toFixed(1)}%`;
  });
  return `linear-gradient(to var(--g-dir), ${stops.join(", ")})`;
}

/**
 * XD "Rectangle 7": #083733 over the left of the hero, fading out to the right (Contact: a wider layer at
 * full strength). Softened from the XD's straight cut-off into an eased, shadow-like falloff that starts a
 * little earlier, so the colour melts into the photo. Mirrored in RTL.
 */
function HeroGradient({ kind }: { kind: "standard" | "contact" }) {
  const stops = easedStops(kind === "contact" ? 42 : 34, (a) => `rgb(8 55 51 / ${a.toFixed(3)})`);
  return (
    <div
      className={cn(
        "absolute inset-y-0 start-0 [--g-dir:right] rtl:[--g-dir:left]",
        kind === "contact" ? "w-[62.4%]" : "w-[50.52%] opacity-[0.697]",
      )}
      style={{ background: `linear-gradient(to var(--g-dir), ${stops})` }}
    />
  );
}

const shellClass = cn(
  "relative isolate flex min-h-[34rem] flex-col justify-center gap-10 overflow-hidden bg-teal-dark pt-24 pb-14 text-white",
  // XD: hero 937 + nav 143 = one 1080px screen → the hero fills the screen above the nav on every desktop
  // height (at least 480px, and never taller than 0.66 × the width, e.g. tall portrait tablets)
  "lg:block lg:h-[clamp(30rem,calc(100svh-var(--u)*143),66vw)] lg:p-0",
);

/**
 * Opacity of the cube field over the #033934 base (0 → 1). The XD has it at 35%
 * (BG1.png's alpha, 90/255); the image file itself is stored at full colour.
 */
const CUBES_OPACITY = 0.35;

/**
 * Home & Our Businesses hero: teal cube field with the milestone tiles.
 */
export async function CubesHero({ milestones, image = "hero/cubes" }: { milestones: TimelineItem[]; image?: ImageName | SiteImage }) {
  // the default cube field (not an image uploaded from the admin in its place)
  const isCubes = resolveImage(image).src === resolveImage("hero/cubes").src;
  return (
    <>
      {/* mobile: a little shorter than the inner-page heroes, so the strip sits closer to the nav */}
      <header className={cn(shellClass, "min-h-[28rem] gap-8 pb-10 lg:min-h-[34rem]")}>
        {/* XD: #033934 base · cube field (1920×1080 from the top, at CUBES_OPACITY) · left gradient */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-teal-darker">
          <div className="absolute inset-0 lg:bottom-auto lg:h-[115.26%]" style={isCubes ? { opacity: CUBES_OPACITY } : undefined}>
            {/* the default cube field is pre-encoded at full colour (scripts/optimize-images.ts, WebP q90, 40 KB):
                served as-is, since next/image's re-encode at other widths smears its soft gradients and cube edges.
                It is the largest element of this hero, so it loads first (fetchPriority high, the logo is small) */}
            <Img
              src={image}
              alt=""
              fill
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              unoptimized={isCubes}
              className="object-cover lg:object-top rtl:-scale-x-100"
            />
          </div>
          <HeroGradient kind="standard" />
        </div>
        {/* Desktop milestones on a stage that is exactly the rendered cover image (object-cover, object-top,
            in the same 115.26% box), so each gold line starts on a cube corner at any hero size. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[115.26%] [container-type:size] lg:block">
          <div className="absolute top-0 left-1/2 h-[max(100cqh,calc(100cqw*1080/1920))] w-[max(100cqw,calc(100cqh*1920/1080))] -translate-x-1/2 [container-type:inline-size]">
            <HeroTiles milestones={milestones} stage />
          </div>
        </div>
        <UtilityBar />
        <HeroLogo />
        <HeroTiles milestones={milestones} />
      </header>
      <SiteNav />
    </>
  );
}

/**
 * Inner-page hero: photo washed in teal, page title on the end side with a gold rule
 * running to the edge of the screen.
 */
export async function PageHero({
  image,
  title,
  body,
  as: Heading = "h1",
  titleSize = "lg",
  layout = HERO_TITLE.default,
  art = HERO_ART.default,
}: {
  image: ImageName | SiteImage;
  title: string;
  body?: string;
  as?: "h1" | "p";
  titleSize?: "lg" | "md";
  layout?: HeroTitleLayout;
  /** colour layers and photo placement from the XD */
  art?: HeroArt;
}) {
  return (
    <>
      <header className={shellClass}>
        {/* XD layers: photo (on the white artboard or the teal base) · #033934 multiply · #083733 left gradient */}
        <div aria-hidden className={cn("absolute inset-0 -z-10", art.under === "white" ? "bg-white" : "bg-teal-darker")}>
          <div
            className={cn(
              "absolute inset-0 opacity-(--op) lg:inset-auto lg:start-(--ax) lg:top-0 lg:h-(--ah) lg:w-(--aw) [--g-dir:right] rtl:[--g-dir:left]",
              // a photo that starts part-way across the hero fades in over its first third: no hard edge
              art.x > 0 && "lg:[mask-image:var(--edge)]",
            )}
            style={{
              ["--op" as string]: String(art.opacity),
              ["--ax" as string]: `${(art.x / 1920) * 100}%`,
              ["--aw" as string]: `${(art.w / 1920) * 100}%`,
              ["--ah" as string]: `${(art.h / 937) * 100}%`,
              ["--edge" as string]: edgeMask(35),
            }}
          >
            <Img src={image} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" className="object-cover object-center" />
          </div>
          {art.multiply ? <div className="absolute inset-0 bg-teal-darker mix-blend-multiply" /> : null}
          {art.gradient ? <HeroGradient kind={art.gradient} /> : null}
        </div>
        <UtilityBar />
        <HeroLogo />
        <div
          className="relative z-10 ms-auto w-[88%] lg:absolute lg:start-(--hx) lg:end-0 lg:top-(--hy) lg:ms-0 lg:w-auto"
          style={{
            ["--hx" as string]: `${(layout.start / 1920) * 100}%`,
            // Redaction 73px on 88px lines: baseline = top + 44 + 0.3em → top = baseline − 66
            ["--hy" as string]: `${((layout.baseline - 66) / 937) * 100}%`,
          }}
        >
          <HeroTitle>
            <Heading
              className={cn(
                "pb-3 font-normal text-primary lg:pb-(--rg) lg:leading-d-88",
                titleSize === "lg" ? "text-54 lg:text-73" : "text-40 lg:text-54",
                layout.inset ? "lg:ps-(--hi)" : null,
              )}
              style={{
                ["--rg" as string]: `calc(var(--u) * ${layout.ruleGap ?? 13})`,
                ["--hi" as string]: `calc(var(--u) * ${layout.inset ?? 0})`,
              }}
            >
              {title}
            </Heading>
          </HeroTitle>
          {body ? (
            <FadeIn delay={0.5} y={10}>
              <p className="mt-6 max-w-[36rem] pe-6 text-14 leading-relaxed text-white md:text-18 lg:mt-d-21 lg:max-w-d-570 lg:pe-0 lg:leading-d-28">{body}</p>
            </FadeIn>
          ) : null}
        </div>
      </header>
      <SiteNav />
    </>
  );
}
