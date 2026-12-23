import { connection } from "next/server";
import { turnstileSiteKey } from "@/lib/turnstile";

/** The widget's public key. Asked for by the forms, because their pages are prerendered before the server's keys are known */
export async function GET() {
  await connection();
  return Response.json({ siteKey: turnstileSiteKey() }, { headers: { "Cache-Control": "no-store" } });
}
