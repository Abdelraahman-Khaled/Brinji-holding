import fs from "node:fs/promises";
import { resolveUploadPath } from "@/lib/uploads";

const TYPES: Record<string, string> = {
  webp: "image/webp",
  avif: "image/avif",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

/**
 * Serves files from the uploads volume. Uploaded names are random UUIDs that are never
 * overwritten, so responses are cached as immutable. Anything under /uploads/private
 * (job application CVs in phase c) is refused here.
 */
export async function GET(_req: Request, ctx: RouteContext<"/uploads/[...path]">) {
  const { path: segments } = await ctx.params;
  const full = resolveUploadPath(`/uploads/${segments.join("/")}`);
  const ext = segments.at(-1)?.split(".").pop()?.toLowerCase() ?? "";
  const type = TYPES[ext];
  if (!full || !type) return new Response("Not found", { status: 404 });

  try {
    const data = await fs.readFile(/*turbopackIgnore: true*/ full);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(data.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
