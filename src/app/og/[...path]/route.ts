import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { resolveUploadPath } from "@/lib/uploads";

/**
 * Social share version of an image: /og/<source path>.jpg → 1200×630 JPEG.
 *   /og/uploads/2026/11/<uuid>.webp.jpg   (media library upload)
 *   /og/images/news/b2b-food-expo.webp.jpg (static image)
 * WhatsApp and LinkedIn do not reliably show WebP/AVIF previews, so posts, jobs and company pages
 * share their image through here. Only public images are served (never /uploads/private).
 */
const PUBLIC_DIR = path.join(process.cwd(), "public");

function resolveSource(segments: string[]): string | null {
  const joined = segments.join("/");
  if (!joined.endsWith(".jpg")) return null;
  const source = "/" + joined.slice(0, -".jpg".length);
  if (!/\.(webp|avif|png|jpe?g)$/i.test(source)) return null;
  if (source.startsWith("/uploads/")) return resolveUploadPath(source);
  if (source.startsWith("/images/")) {
    const relative = decodeURIComponent(source.slice(1));
    if (relative.split("/").some((seg) => seg === ".." || seg === "" || seg.startsWith("."))) return null;
    const full = path.resolve(/*turbopackIgnore: true*/ PUBLIC_DIR, relative);
    return full.startsWith(path.join(PUBLIC_DIR, "images") + path.sep) ? full : null;
  }
  return null;
}

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await ctx.params;
  const file = resolveSource(segments);
  if (!file) return new Response("Not found", { status: 404 });
  try {
    const input = await fs.readFile(/*turbopackIgnore: true*/ file);
    const { hasAlpha } = await sharp(input).metadata();
    // transparent images are logos: fit whole on white with a margin; photos fill the frame
    const pipeline = hasAlpha
      ? sharp({ create: { width: 1200, height: 630, channels: 3, background: "#ffffff" } }).composite([
          { input: await sharp(input).resize(760, 380, { fit: "inside" }).toBuffer(), gravity: "center" },
        ])
      : sharp(input).resize(1200, 630, { fit: "cover", position: "attention" });
    const jpeg = await pipeline.flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    return new Response(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(jpeg.byteLength),
        // source files are never overwritten in place (uploads get new random names)
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
