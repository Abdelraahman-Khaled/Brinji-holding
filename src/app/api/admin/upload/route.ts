import { NextResponse } from "next/server";
import { getUserWith } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { processAndStoreImage, UploadError } from "@/lib/uploads";
import { UPLOAD_MAX_BYTES } from "@/lib/validations/content";
import { rateLimit } from "@/lib/rate-limit";

/**
 * POST multipart/form-data { file, altEn?, altAr? }
 * Compresses and converts the image on the server, stores the file in the uploads volume
 * and creates a Media row (path + dimensions only).
 */
export async function POST(req: Request) {
  const admin = await getUserWith("media");
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!rateLimit(`upload:${admin.id}`, 60, 60_000).ok) {
    return NextResponse.json({ error: "Too many uploads, wait a minute." }, { status: 429 });
  }

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > UPLOAD_MAX_BYTES + 1024 * 64) {
    return NextResponse.json({ error: "Images must be 15 MB or smaller." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  if (file.size > UPLOAD_MAX_BYTES) {
    return NextResponse.json({ error: "Images must be 15 MB or smaller." }, { status: 413 });
  }

  try {
    const stored = await processAndStoreImage(Buffer.from(await file.arrayBuffer()));
    const altEn = String(form.get("altEn") ?? "").slice(0, 200);
    const altAr = String(form.get("altAr") ?? "").slice(0, 200);
    const media = await prisma.media.create({ data: { ...stored, altEn, altAr } });
    return NextResponse.json({
      media: { id: media.id, path: media.path, width: media.width, height: media.height, altEn, altAr, sizeBytes: media.sizeBytes },
      originalBytes: file.size,
    });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: 415 });
    console.error("upload failed", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
