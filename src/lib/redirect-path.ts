/** Address rules shared by the redirects form, its Server Action and the proxy. */

export const REDIRECT_TYPES = [
  { code: "301", label: "301 · Moved permanently", help: "The page has a new address for good. Google moves its ranking to the new page. The usual choice." },
  { code: "302", label: "302 · Temporary", help: "The page will be back. Google keeps the old address in its results." },
  { code: "307", label: "307 · Temporary (strict)", help: "Like 302, but the browser must repeat the request exactly as it was sent." },
  { code: "308", label: "308 · Permanent (strict)", help: "Like 301, but the browser must repeat the request exactly as it was sent." },
  { code: "410", label: "410 · Deleted", help: "The page is gone for good and nothing replaces it. Google removes it from its results." },
] as const;

export const REDIRECT_CODES = REDIRECT_TYPES.map((t) => t.code) as ["301", "302", "307", "308", "410"];

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** How a path is stored and compared: decoded, single slashes, none at the end */
export function normalizePath(path: string): string {
  const clean = decode(path.trim()).normalize("NFC").replace(/\/{2,}/g, "/").replace(/\/+$/, "");
  return clean.startsWith("/") ? clean : `/${clean}`;
}

/** "brinji.com/en/news" pasted without https:// (a first part with a dot and something after it, or www.) */
const BARE_HOST = /^(www\.[^/\s]+|[^/\s]+\.[^/\s.]+(?=\/))/i;

const withScheme = (input: string) => (BARE_HOST.test(input) ? `https://${input}` : input);

/** "https://brinji.com/en/about.html", "brinji.com/en/about.html" or "en/about.html" → "/en/about.html" */
export function sourcePath(input: string): string {
  return normalizePath(withScheme(input.trim()).replace(/^https?:\/\/[^/]+/i, ""));
}

/** Tidies a typed destination: a full address stays one, anything else becomes a path */
export function destinationAddress(input: string): string {
  const value = withScheme(input.trim());
  if (isExternal(value)) return value;
  const [, path = "", suffix = ""] = /^([^?#]*)(.*)$/.exec(value) ?? [];
  return normalizePath(path) + suffix;
}

export const isExternal = (destination: string) => /^https?:\/\//i.test(destination);

/** The page part of an internal destination, without ?query and #section */
export const destinationPath = (destination: string) => normalizePath(destination.split(/[?#]/)[0]);

/** Addresses the site itself needs: a redirect must never take them over */
const RESERVED = /^\/(admin|api|_next|_vercel|uploads|images|brand|og|site-icon)(\/|$)|^\/(robots\.txt|sitemap\.xml|favicon\.ico)$/i;

/** "/ar/news/x" → { lang: "ar", rest: "/news/x" }; without a language, `lang` is missing */
export function splitLanguage(path: string): { lang?: "en" | "ar"; rest: string } {
  const match = /^\/(en|ar)(?=[/?#]|$)(.*)$/.exec(path);
  return match ? { lang: match[1] as "en" | "ar", rest: match[2].startsWith("/") ? match[2] : `/${match[2]}` } : { rest: path };
}

/** An address without a language that stands for the page in both languages (files have no language) */
export const forBothLanguages = (path: string) => !isExternal(path) && !splitLanguage(path).lang && !RESERVED.test(path) && !destinationPath(path).includes(".");

/** A destination without a language opens in the visitor's one, when it is known */
export function localizeDestination(destination: string, lang?: string): string {
  if (!lang || !forBothLanguages(destination)) return destination;
  return `/${lang}${destination.replace(/^\/(?=[?#]|$)/, "")}`;
}

/** The redirect for a page: its own, else the one written without a language */
export function matchRedirect<T>(path: string, rules: ReadonlyMap<string, T>): T | undefined {
  const { lang, rest } = splitLanguage(path);
  return rules.get(path) ?? (lang && rest !== "/" ? rules.get(rest) : undefined);
}

export function sourceError(input: string): string | null {
  const value = input.trim();
  if (!value) return "Type the address to redirect, or choose a page";
  if (/[?#]/.test(value)) return "Type the address without ? or #. Whatever follows them is passed on to the new page.";
  if (/\s/.test(value)) return "An address cannot contain spaces";
  const path = sourcePath(value);
  if (path === "/") return "The site's root cannot be redirected: it sends visitors to their language";
  if (RESERVED.test(path)) return "This address is used by the site itself and cannot be redirected";
  return null;
}

export function destinationError(input: string): string | null {
  const value = input.trim();
  if (!value) return "Type where visitors should go, or choose a page";
  if (/\s/.test(value)) return "An address cannot contain spaces";
  const address = destinationAddress(value);
  if (isExternal(address) && !URL.canParse(address)) return "Enter a full address, e.g. https://example.com/page";
  return null;
}

/**
 * Would a redirect from `source` to `destination` send visitors in a circle?
 * `rows` maps every other source to its destination ("" for 410).
 */
export function makesLoop(source: string, destination: string, rows: ReadonlyMap<string, string>): boolean {
  const rules = new Map(rows).set(source, destination);
  const circles = (path: string, before: ReadonlySet<string>): boolean => {
    if (before.has(path)) return true;
    const seen = new Set(before).add(path);
    const { lang } = splitLanguage(path);
    const next = matchRedirect(path, rules);
    if (next === undefined) {
      // no redirect here: the site adds the visitor's language, which may have one
      return forBothLanguages(path) && ["en", "ar"].some((l) => circles(normalizePath(`/${l}${path}`), seen));
    }
    if (!next || isExternal(next)) return false;
    return circles(destinationPath(localizeDestination(next, lang)), seen);
  };
  const starts = splitLanguage(source).lang ? [source] : [source, `/en${source}`, `/ar${source}`];
  return starts.some((path) => circles(path, new Set()));
}
