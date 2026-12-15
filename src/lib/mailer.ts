import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import nodemailer, { type Transporter } from "nodemailer";
import type Mail from "nodemailer/lib/mailer";
import sharp from "sharp";

/**
 * Outgoing mail over SMTP. Configure with SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS
 * (and optionally SMTP_SECURE, MAIL_FROM). When SMTP_HOST is unset, mail is skipped and
 * logged, so local development works without a mail server.
 */
export const CAREERS_EMAIL = process.env.CAREERS_EMAIL || "Career@brinji-holding.com";

let transporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  const host = process.env.SMTP_HOST;
  if (!host) return (transporter = null);
  const port = Number(process.env.SMTP_PORT || 587);
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" } : undefined,
  });
  return transporter;
}

export function mailFrom(): string {
  return process.env.MAIL_FROM || process.env.SMTP_USER || CAREERS_EMAIL;
}

export async function sendMail(message: Mail.Options): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    console.warn(`[mail] SMTP_HOST is not set; skipped "${message.subject}" to ${String(message.to)}`);
    return false;
  }
  await t.sendMail({ from: mailFrom(), ...message });
  return true;
}

/** The brand logo as an inline PNG attachment (WebP is not shown by every mail client). */
export const LOGO_CID = "brinji-logo@brinji";
let logoPng: Promise<Buffer | null> | undefined;

export async function logoAttachment(): Promise<Mail.Attachment | null> {
  logoPng ??= fs
    .readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), "public/images/brand/brinji-logo.webp"))
    .then((buf) => sharp(buf).resize({ width: 320 }).png().toBuffer())
    .catch((err) => {
      console.error("[mail] logo unavailable", err);
      return null;
    });
  const content = await logoPng;
  return content ? { filename: "brinji-logo.png", content, cid: LOGO_CID, contentType: "image/png" } : null;
}
