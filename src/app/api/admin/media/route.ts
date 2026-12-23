import { NextResponse } from "next/server";
import { getUserWith } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";

/** GET ?page=1&q=  → media library page for the image picker */
export async function GET(req: Request) {
  const admin = await getUserWith("media");
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const take = 30;
  const where = q
    ? { OR: [{ altEn: { contains: q, mode: "insensitive" as const } }, { altAr: { contains: q } }, { path: { contains: q } }] }
    : {};

  const [items, total] = await Promise.all([
    prisma.media.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * take,
      take,
      select: { id: true, path: true, width: true, height: true, altEn: true, altAr: true, sizeBytes: true },
    }),
    prisma.media.count({ where }),
  ]);
  return NextResponse.json({ items, page, pages: Math.max(1, Math.ceil(total / take)) });
}
