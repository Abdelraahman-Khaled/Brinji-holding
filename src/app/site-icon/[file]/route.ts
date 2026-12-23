import { iconHeaders, siteIconPng } from "@/server/site-icon";

/** Tab icon sizes linked from <head>; 180 is the iOS home-screen icon */
const SIZES = ["48", "192", "180"];

export async function GET(req: Request, ctx: RouteContext<"/site-icon/[file]">) {
  const { file } = await ctx.params;
  const size = file.replace(/\.png$/, "");
  if (!file.endsWith(".png") || !SIZES.includes(size)) return new Response("Not found", { status: 404 });
  const png = await siteIconPng(Number(size), { opaque: size === "180" });
  return new Response(new Uint8Array(png), { headers: iconHeaders(req, "image/png") });
}
