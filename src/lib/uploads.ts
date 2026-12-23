import "server-only";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";

/** Root folder for uploaded files (a Docker volume in production). */
export const UPLOAD_DIR = path.resolve(
  /*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "uploads"),
);

const FORMAT: "webp" | "avif" = process.env.UPLOAD_FORMAT === "avif" ? "avif" : "webp";
const MAX_DIMENSION = 2400;
const ACCEPTED_INPUT = new Set(["jpeg", "png", "webp", "avif", "gif", "tiff", "heif"]);

export class UploadError extends Error {}

export interface ProcessedImage {
  path: string; // public URL path, e.g. /uploads/2026/11/<uuid>.webp
  width: number;
  height: number;
  sizeBytes: number;
  mime: string;
}

/**
 * Validates the bytes by decoding them with sharp (the extension and MIME type sent by the
 * browser are not trusted), auto-rotates from EXIF, strips metadata, caps the size at
 * 2400px and re-encodes to WebP (or AVIF). Only the resulting path is stored in the DB.
 */
export async function processAndStoreImage(input: Buffer): Promise<ProcessedImage> {
  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: 80_000_000 }).metadata();
  } catch {
    throw new UploadError("This file is not a supported image.");
  }
  if (!meta.format || !ACCEPTED_INPUT.has(meta.format)) {
    throw new UploadError("Use a JPEG, PNG, WebP, AVIF, GIF or TIFF image.");
  }

  const pipeline = sharp(input, { limitInputPixels: 80_000_000, animated: false })
    .rotate()
    .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true });

  const encoded =
    FORMAT === "avif"
      ? pipeline.avif({ quality: 80, chromaSubsampling: "4:4:4", effort: 4 })
      : // visually lossless: the master copy keeps the original's detail; next/image does the size savings per screen
        pipeline.webp({ quality: 92, alphaQuality: 100, effort: 5, smartSubsample: true });

  const { data, info } = await encoded.toBuffer({ resolveWithObject: true });

  const now = new Date();
  const folder = path.join(String(now.getUTCFullYear()), String(now.getUTCMonth() + 1).padStart(2, "0"));
  const fileName = `${randomUUID()}.${FORMAT}`;
  await fs.mkdir(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, folder), { recursive: true });
  await fs.writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, folder, fileName), data);

  return {
    path: `/uploads/${folder.split(path.sep).join("/")}/${fileName}`,
    width: info.width,
    height: info.height,
    sizeBytes: info.size,
    mime: `image/${FORMAT}`,
  };
}

/**
 * Maps a public /uploads/... URL to a file inside UPLOAD_DIR.
 * Returns null for anything outside the folder (path traversal) or under /private.
 */
export function resolveUploadPath(urlPath: string): string | null {
  if (!urlPath.startsWith("/uploads/")) return null;
  const relative = decodeURIComponent(urlPath.slice("/uploads/".length));
  if (relative.split(/[\\/]/).some((seg) => seg === ".." || seg === "" || seg.startsWith("."))) return null;
  if (relative.split(/[\\/]/)[0] === "private") return null;
  const full = path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR, relative);
  if (!full.startsWith(UPLOAD_DIR + path.sep)) return null;
  return full;
}

const PUBLIC_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "public");

/**
 * File behind a public image address: an upload, or a design image in public/images or public/brand.
 * Returns null for anything else (never a private upload).
 */
export function publicImageFile(src: string): string | null {
  if (src.startsWith("/uploads/")) return resolveUploadPath(src);
  if (!/^\/(images|brand)\//.test(src)) return null;
  const relative = decodeURIComponent(src.slice(1));
  if (relative.split(/[\\/]/).some((seg) => seg === ".." || seg === "" || seg.startsWith("."))) return null;
  return path.join(/*turbopackIgnore: true*/ PUBLIC_DIR, relative);
}

/** Deletes an uploaded file. Static images under /images are never touched. */
export async function deleteUploadedFile(urlPath: string) {
  const full = resolveUploadPath(urlPath);
  if (!full) return;
  await fs.rm(/*turbopackIgnore: true*/ full, { force: true });
}
