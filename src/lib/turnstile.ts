import "server-only";

/**
 * Cloudflare Turnstile ("I'm not a robot") on the public forms. Off until both keys are set. They are read at
 * run time, so adding them needs a restart, not a rebuild.
 */
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

function keys() {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim();
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  return siteKey && secret ? { siteKey, secret } : null;
}

/** Public key for the widget, or null while the check is off */
export const turnstileSiteKey = () => keys()?.siteKey ?? null;

/** Did a person send this form? A token works once, for five minutes */
export async function passedTurnstile(token: unknown): Promise<boolean> {
  const config = keys();
  if (!config) return true;
  if (typeof token !== "string" || !token || token.length > 2048) return false;
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret: config.secret, response: token }),
      signal: AbortSignal.timeout(8_000),
    });
    const result = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!result.success) console.warn("[turnstile] refused", result["error-codes"]);
    return result.success === true;
  } catch (err) {
    console.error("[turnstile] could not be checked", err);
    return false;
  }
}
