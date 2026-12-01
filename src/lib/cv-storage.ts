import "server-only";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "./uploads";
import { CV_MAX_BYTES, checkCvFile } from "./validations/careers";

/**
 * Job-application CVs. Stored under UPLOAD_DIR/private/cv, which the public /uploads
 * route refuses to serve; admins download them through /api/admin/applications/[id]/cv.
 */
const PRIVATE_ROOT = path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, "private");

const TYPES = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;
type CvExt = keyof typeof TYPES;

export class CvError extends Error {
  constructor(public code: "cvRequired" | "cvType" | "cvSize") {
    super(code);
  }
}

/** Identify the file from its first bytes; the browser's MIME type and extension are not trusted. */
function sniff(buf: Buffer, ext: CvExt): boolean {
  if (ext === "pdf") return buf.subarray(0, 5).toString("latin1") === "%PDF-";
  if (ext === "doc") return buf.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
  // .docx is a ZIP package that contains a word/ folder
  return buf.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])) && buf.includes("word/");
}

export async function storeCv(file: File) {
  const precheck = checkCvFile(file);
  if (precheck) throw new CvError(precheck);
  const ext = file.name.split(".").pop()!.toLowerCase() as CvExt;
  const buf = Buffer.from(await file.arrayBuffer());
  if (buf.byteLength > CV_MAX_BYTES) throw new CvError("cvSize");
  if (!sniff(buf, ext)) throw new CvError("cvType");

  const now = new Date();
  const rel = path.posix.join(
    "private",
    "cv",
    String(now.getUTCFullYear()),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    `${randomUUID()}.${ext}`,
  );
  const full = path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, rel);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, buf, { mode: 0o600 });

  // Keep a readable, safe display name (no paths/control chars)
  const name = file.name.replace(/[\\/\x00-\x1f]/g, "").slice(-120) || `cv.${ext}`;
  return { cvPath: rel, cvName: name, cvMime: TYPES[ext], cvSize: buf.byteLength };
}

/** Absolute path for a stored CV, or null if the value points outside private/cv. */
export function resolveCvPath(rel: string): string | null {
  if (!/^private\/cv\/[0-9]{4}\/[0-9]{2}\/[0-9a-f-]{36}\.(pdf|docx?)$/.test(rel)) return null;
  const full = path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR, rel);
  return full.startsWith(PRIVATE_ROOT + path.sep) ? full : null;
}

export async function deleteCv(rel: string) {
  const full = resolveCvPath(rel);
  if (full) await fs.rm(/*turbopackIgnore: true*/ full, { force: true });
}
