/**
 * Explicit mapping of the design slices in /images that the site actually uses.
 * Anything not listed here is reference material (full-page mockups, text rendered
 * as images, UI chrome that is rebuilt in code) and is never shipped.
 *
 * key    → output path under public/images (without extension)
 * source → file name inside /images
 * kind   → "photo" (visually lossless WebP q92, alpha kept) or "logo" (lossless WebP)
 * maxWidth → optional downscale; by default the source resolution is kept
 * crop   → optional region to extract first (used where a logo only exists inside a card slice)
 */
export type ImageKind = "photo" | "logo";

export interface ImageSource {
  source: string;
  kind: ImageKind;
  maxWidth?: number;
  crop?: { left: number; top: number; width: number; height: number };
  /** trim uniform borders after cropping (white card background) */
  trim?: boolean;
  /** turn the white card background transparent so the logo works on dark sections */
  whiteToAlpha?: boolean;
  /**
   * Use the colour pixels at full opacity, dropping the file's alpha channel, encoded lossless (exact pixels).
   * The cube field PNG holds its colours at a uniform 35% alpha; the hero sets the opacity in CSS instead
   * (CUBES_OPACITY in src/components/site/hero.tsx), so it can be tuned without re-exporting.
   */
  opaque?: boolean;
  /**
   * Encode lossy WebP at this quality instead of the default for the kind. For the cube field: shown at
   * 35% opacity over dark teal, q90 differs from lossless by ~0.1/255 on screen but is 26 KB instead of 478 KB
   * (it is the largest element of the Home and Our Businesses heroes, so its size sets their load time).
   */
  quality?: number;
}

export const imageMap = {
  // Brand
  "brand/brinji-logo": { source: "Group 1.png", kind: "logo" },
  "brand/brinji-watermark": { source: "Group -5.png", kind: "logo", maxWidth: 1920 },

  // Hero backgrounds
  // translucent overlay in the XD (35%): stored at full colour, the opacity is applied in the hero
  "hero/cubes": { source: "BG1.png", kind: "logo", opaque: true, quality: 90 },
  // Hero photos: the XD originals scaled to their artboard rectangle and cropped to the visible hero area
  // (placement + colour layers live in src/components/site/hero.tsx → HERO_ART)
  "hero/holding": { source: "hero-holding-xd.jpg", kind: "photo" },
  "hero/partners": { source: "hero-partners-xd.jpg", kind: "photo" },
  "hero/careers": { source: "hero-careers-xd.jpg", kind: "photo" },
  "hero/news": { source: "hero-news-xd.jpg", kind: "photo" },
  "hero/contact": { source: "hero-contact-xd.jpg", kind: "photo" },

  // Section imagery
  "sections/businesses-corridor": { source: "Mask Group 1.png", kind: "photo" },
  // Our Businesses band: night photo, fading into the sunrise one as the band scrolls in
  "sections/businesses-night": { source: "businesses-night.png", kind: "photo" },
  "sections/businesses-sunrise": { source: "businesses-sunrise.png", kind: "photo" },
  "sections/holding-warehouse": { source: "Mask Group 8.png", kind: "photo" }, // photo cut-out, alpha kept
  "gallery/warehouse-interior": { source: "_SSA0641.png", kind: "photo" },
  "gallery/warehouse-aerial": { source: "Mask Group 9.png", kind: "photo" },
  "gallery/warehouse-sunset": { source: "Mask Group 10.png", kind: "photo" },

  // Group companies
  "companies/sawab": { source: "Group 46.png", kind: "logo" },
  "companies/b2b": { source: "Group 111.png", kind: "logo" },
  "companies/top-brands": { source: "Group 113.png", kind: "logo" },
  "companies/b2d": { source: "Group 115.png", kind: "logo" },
  "companies/b2m": {
    source: "Group 106.png",
    kind: "logo",
    crop: { left: 50, top: 60, width: 450, height: 235 },
    trim: true,
    whiteToAlpha: true,
  },
  "companies/b2b-pharma": {
    source: "Group 120.png",
    kind: "logo",
    crop: { left: 50, top: 30, width: 470, height: 270 },
    trim: true,
    whiteToAlpha: true,
  },

  // Partners
  "partners/mondelez": { source: "MDLZ Logo RGB.png", kind: "logo" },
  "partners/heinz": { source: "HEINZ_Transparent Logo-PNG.png", kind: "logo" },
  "partners/arla": { source: "Group 86.png", kind: "logo" },
  "partners/barilla": { source: "Group 93.png", kind: "logo" },
  "partners/savola": { source: "savola-seeklogo.png", kind: "logo" },
  "partners/pinar": { source: "Group 95.png", kind: "logo" },
  "partners/ulker": { source: "ulker-seeklogo.png", kind: "logo" },
  "partners/clipper": { source: "Group 97.png", kind: "logo" },

  // News
  "news/b2b-food-expo": {
    source: "Group 37.png",
    kind: "photo",
    crop: { left: 49, top: 39, width: 372, height: 316 },
  },
} satisfies Record<string, ImageSource>;

export type ImageKey = keyof typeof imageMap;
