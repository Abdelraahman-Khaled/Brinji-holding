import "server-only";
import fs from "node:fs/promises";
import sharp from "sharp";
import { getSettings } from "@/lib/data";
import { publicImageFile } from "@/lib/uploads";

/** The tab icon chosen in Settings (or the original one) as a square PNG */
export async function siteIconPng(size: number, { opaque = false } = {}): Promise<Buffer> {
  const { favicon } = await getSettings();
  const draw = async (src: string) => {
    const file = publicImageFile(src);
    if (!file) throw new Error(`Not a public image: ${src}`);
    const image = sharp(await fs.readFile(/*turbopackIgnore: true*/ file), { density: 300 }).resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    });
    // iOS paints transparent pixels black
    return (opaque ? image.flatten({ background: "#ffffff" }) : image).png().toBuffer();
  };
  try {
    return await draw(favicon.src);
  } catch (err) {
    console.error("[icon] using the original site icon", err);
    return draw(DEFAULT_ICON);
  }
}

const DEFAULT_ICON = "/brand/icon.svg";

/** The address changes with the icon (?v=), so a copy with a version can be kept for long */
export const iconHeaders = (req: Request, type: string) => ({
  "Content-Type": type,
  "Cache-Control": new URL(req.url).searchParams.has("v") ? "public, max-age=31536000, immutable" : "public, max-age=3600",
  "X-Content-Type-Options": "nosniff",
});
