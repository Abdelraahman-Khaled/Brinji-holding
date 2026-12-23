import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { getUserWith } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { resolveCvPath } from "@/lib/cv-storage";

/** Authenticated CV download. Always served as an attachment, never inline. */
export async function GET(_req: Request, ctx: RouteContext<"/api/admin/applications/[id]/cv">) {
  const admin = await getUserWith("inbox");
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const app = await prisma.jobApplication.findUnique({
    where: { id },
    select: { cvPath: true, cvName: true, cvMime: true, readAt: true },
  });
  const full = app ? resolveCvPath(app.cvPath) : null;
  if (!app || !full) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let data: Buffer;
  try {
    data = await fs.readFile(/*turbopackIgnore: true*/ full);
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }

  if (!app.readAt) await prisma.jobApplication.update({ where: { id }, data: { readAt: new Date() } });

  const ascii = app.cvName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "");
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": app.cvMime,
      "Content-Length": String(data.byteLength),
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(app.cvName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
