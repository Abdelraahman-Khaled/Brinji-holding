import "server-only";
import { LOGO_CID } from "@/lib/mailer";
import { SITE_URL } from "@/lib/site";

/** Brand palette from globals.css, inlined because mail clients ignore stylesheets. */
const C = {
  gold: "#a7815f",
  teal: "#083733",
  tealDarker: "#033934",
  light: "#f7f7f7",
  text: "#707070",
  line: "#e6e1dc",
};
const SERIF = "Georgia, 'Times New Roman', serif";
const ARABIC = "Tahoma, Arial, sans-serif";

/** Same labels as the dashboard inbox. */
export const CONTACT_TOPIC_LABELS: Record<string, string> = {
  general: "General enquiry",
  partnership: "Partnership",
  supplier: "Supplier / manufacturer",
  media: "Media & press",
  careers: "Careers",
};

export interface ContactEmailData {
  id: string;
  topic: string;
  fullName: string;
  email: string;
  phone: string;
  message: string;
  page: string;
  locale: string;
  createdAt: Date;
  hasLogo: boolean;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function row(label: string, value: string) {
  return `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid ${C.line};width:34%;vertical-align:top;font-family:${SERIF};font-size:13px;letter-spacing:.04em;color:${C.gold};">${label}</td>
      <td dir="auto" style="padding:12px 0;border-bottom:1px solid ${C.line};vertical-align:top;text-align:left;font-family:${SERIF},${ARABIC};font-size:15px;color:${C.teal};">${value}</td>
    </tr>`;
}

export function contactEmail(d: ContactEmailData) {
  const adminUrl = `${SITE_URL}/admin/messages`;
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Damascus" }).format(d.createdAt);
  const topic = CONTACT_TOPIC_LABELS[d.topic] ?? d.topic;
  const subject = `New message: ${topic} – ${d.fullName}`;
  const lang = d.locale === "ar" ? "Arabic" : "English";

  const header = d.hasLogo
    ? `<img src="cid:${LOGO_CID}" width="160" alt="Brinji Holding" style="display:block;width:160px;max-width:160px;height:auto;border:0;" />`
    : `<span style="font-family:${SERIF};font-size:26px;font-weight:bold;color:${C.gold};">Brinji Holding</span>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="color-scheme" content="light" />
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.light};">
<div style="display:none;max-height:0;overflow:hidden;">${esc(d.fullName)} sent a message (${esc(topic)}).</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.light};">
  <tr><td align="center" style="padding:32px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;">
      <tr><td style="background:${C.teal};padding:32px 40px;">${header}</td></tr>
      <tr><td style="height:4px;line-height:4px;font-size:0;background:${C.gold};">&nbsp;</td></tr>

      <tr><td style="padding:36px 40px 0;">
        <p style="margin:0 0 6px;font-family:${SERIF};font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:${C.text};">New contact message</p>
        <h1 style="margin:0;font-family:${SERIF};font-size:26px;line-height:1.3;font-weight:bold;color:${C.gold};">${esc(topic)}</h1>
      </td></tr>

      <tr><td style="padding:24px 40px 0;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${row("From", `<strong>${esc(d.fullName)}</strong>`)}
          ${row("Email", `<a href="mailto:${esc(d.email)}" style="color:${C.teal};text-decoration:underline;">${esc(d.email)}</a>`)}
          ${d.phone ? row("Phone", `<a href="tel:${esc(d.phone.replace(/[^\d+]/g, ""))}" style="color:${C.teal};text-decoration:none;">${esc(d.phone)}</a>`) : ""}
          ${row("Received", `${esc(when)} <span style="color:${C.text};font-size:13px;">· ${lang} site${d.page ? ` · ${esc(d.page)}` : ""}</span>`)}
        </table>
      </td></tr>

      <tr><td style="padding:28px 40px 0;">
        <p style="margin:0 0 10px;font-family:${SERIF};font-size:13px;letter-spacing:.04em;color:${C.gold};">Message</p>
        <div dir="auto" style="background:${C.light};border-inline-start:3px solid ${C.gold};padding:18px 20px;font-family:${SERIF},${ARABIC};font-size:15px;line-height:1.7;color:${C.teal};white-space:pre-wrap;">${esc(d.message.trim())}</div>
      </td></tr>

      <tr><td style="padding:32px 40px 40px;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="background:${C.gold};">
            <a href="${adminUrl}" style="display:inline-block;padding:14px 28px;font-family:${SERIF};font-size:15px;color:#ffffff;text-decoration:none;">Open in dashboard</a>
          </td>
          <td style="width:12px;">&nbsp;</td>
          <td style="border:1px solid ${C.teal};">
            <a href="mailto:${esc(d.email)}" style="display:inline-block;padding:13px 24px;font-family:${SERIF};font-size:15px;color:${C.teal};text-decoration:none;">Reply</a>
          </td>
        </tr></table>
      </td></tr>

      <tr><td style="background:${C.tealDarker};padding:20px 40px;font-family:${SERIF};font-size:12px;line-height:1.6;color:#b9c7c4;">
        Sent automatically by the contact form on <a href="${SITE_URL}" style="color:${C.gold};text-decoration:none;">${esc(SITE_URL.replace(/^https?:\/\//, ""))}</a>.
        Replying to this email replies to the sender.
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;

  const text = [
    `New contact message: ${topic}`,
    "",
    `From: ${d.fullName}`,
    `Email: ${d.email}`,
    d.phone ? `Phone: ${d.phone}` : "",
    `Received: ${when} (${lang} site${d.page ? `, ${d.page}` : ""})`,
    "",
    "Message:",
    d.message.trim(),
    "",
    `Dashboard: ${adminUrl}`,
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");

  return { subject, html, text };
}
