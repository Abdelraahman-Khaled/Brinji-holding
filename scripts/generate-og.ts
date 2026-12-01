/**
 * Social share images (Open Graph / Twitter), 1200×630 JPEG, one per main page.
 * Each one recreates that page's hero (photo + the XD colour layers) with the logo, so a shared link
 * looks like the site. JPEG because WhatsApp and LinkedIn do not reliably show WebP previews.
 *
 *   npx tsx scripts/generate-og.ts
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";

const ROOT = process.cwd();
const IMG = path.join(ROOT, "public", "images");
const OUT = path.join(IMG, "og");

// Work on a 1920-wide canvas with the share aspect ratio (1200×630), then downscale.
const W = 1920;
const H = 1008;

type Art = {
  photo?: string; // hero photo (public/images/…)
  x?: number; // photo left edge on the 1920 hero
  w?: number; // photo width on the 1920 hero
  opacity?: number;
  under: "white" | "teal";
  multiply: boolean;
  gradient: "standard" | "contact" | null;
  cubes?: boolean;
};

const PAGES: Record<string, Art> = {
  default: { under: "teal", multiply: false, gradient: "standard", cubes: true },
  home: { under: "teal", multiply: false, gradient: "standard", cubes: true },
  businesses: { under: "teal", multiply: false, gradient: "standard", cubes: true },
  holding: { photo: "hero/holding.webp", x: 246, w: 1674, opacity: 0.348, under: "teal", multiply: false, gradient: null },
  partners: { photo: "hero/partners.webp", x: 290, w: 1630, opacity: 1, under: "white", multiply: true, gradient: "standard" },
  news: { photo: "hero/news.webp", x: 0, w: 1920, opacity: 0.427, under: "white", multiply: true, gradient: "standard" },
  careers: { photo: "hero/careers.webp", x: 0, w: 1920, opacity: 0.49, under: "white", multiply: true, gradient: "standard" },
  contact: { photo: "hero/contact.webp", x: 541, w: 1379, opacity: 1, under: "white", multiply: true, gradient: "contact" },
};

const ease = (t: number) => t * t * (3 - 2 * t);

/** The site's left colour layer (#083733, eased fade), as an SVG overlay. */
function gradientSvg(kind: "standard" | "contact") {
  const width = kind === "contact" ? W * 0.624 : W * 0.5052;
  const from = kind === "contact" ? 42 : 34;
  const strength = kind === "contact" ? 1 : 0.697;
  const stops = [`<stop offset="0" stop-color="#083733" stop-opacity="${strength}"/>`, `<stop offset="${from / 100}" stop-color="#083733" stop-opacity="${strength}"/>`];
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    stops.push(`<stop offset="${(from + (100 - from) * t) / 100}" stop-color="#083733" stop-opacity="${(strength * (1 - ease(t))).toFixed(3)}"/>`);
  }
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">${stops.join("")}</linearGradient></defs><rect width="${width}" height="${H}" fill="url(#g)"/></svg>`,
  );
}

/** Mask that fades a photo in from its left edge over the first 35% (no hard edge). */
function edgeMaskSvg(w: number) {
  const stops = Array.from({ length: 11 }, (_, i) => `<stop offset="${(0.35 * i) / 10}" stop-color="#fff" stop-opacity="${ease(i / 10).toFixed(3)}"/>`).join("");
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${H}"><defs><linearGradient id="m" x1="0" x2="1">${stops}<stop offset="1" stop-color="#fff"/></linearGradient></defs><rect width="${w}" height="${H}" fill="url(#m)"/></svg>`,
  );
}

async function render(name: string, art: Art) {
  const layers: OverlayOptions[] = [];

  if (art.cubes) {
    const cubes = await sharp(path.join(IMG, "hero/cubes.webp")).resize(W, H, { fit: "cover", position: "top" }).toBuffer();
    layers.push({ input: cubes, top: 0, left: 0 });
  }

  if (art.photo && art.w !== undefined && art.x !== undefined) {
    let photo = sharp(path.join(IMG, art.photo)).resize(art.w, H, { fit: "cover" }).ensureAlpha();
    if (art.x > 0) {
      // soften the photo's leading edge, as on the site
      photo = sharp(await photo.composite([{ input: edgeMaskSvg(art.w), blend: "dest-in" }]).png().toBuffer());
    }
    // photo opacity
    const buf = await photo.png().toBuffer();
    const faded = await sharp(buf)
      .composite([{ input: Buffer.from([255, 255, 255, Math.round(255 * (art.opacity ?? 1))]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: "dest-in" }])
      .png()
      .toBuffer();
    layers.push({ input: faded, top: 0, left: art.x });
  }

  if (art.multiply) {
    layers.push({ input: { create: { width: W, height: H, channels: 4, background: "#033934" } }, blend: "multiply" });
  }
  if (art.gradient) layers.push({ input: gradientSvg(art.gradient) });

  // logo where the hero has it: 640 wide, 112px from the left, vertically centred
  const logo = await sharp(path.join(IMG, "brand/brinji-logo.webp")).resize({ width: 640 }).toBuffer();
  const lm = await sharp(logo).metadata();
  layers.push({ input: logo, left: 112, top: Math.round((H - lm.height!) / 2) });

  const base = sharp({ create: { width: W, height: H, channels: 4, background: art.under === "white" ? "#ffffff" : "#033934" } });
  const full = await base.composite(layers).png().toBuffer();
  const file = path.join(OUT, `${name}.jpg`);
  const info = await sharp(full).resize(1200, 630).flatten({ background: "#033934" }).jpeg({ quality: 82, mozjpeg: true }).toFile(file);
  console.log(`og/${name}.jpg  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)}KB`);
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  for (const [name, art] of Object.entries(PAGES)) await render(name, art);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
