import NextAuth from "next-auth";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig } from "./auth.config";
import { routing } from "./i18n/routing";
import { findRedirect, type RedirectRule } from "./lib/redirects";

const { auth } = NextAuth(authConfig);
const intl = createMiddleware(routing);

/** 410: the page was deleted for good (Dashboard → Redirects) */
const GONE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page removed | تمت إزالة الصفحة</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-content:center;gap:3rem;padding:2rem;box-sizing:border-box;background:#083733;color:#fff;font:1.125rem/1.6 Georgia,"Times New Roman",serif;text-align:center}
[lang=ar]{font-family:Tahoma,Arial,sans-serif}
h1,h2{margin:0 0 .5rem;font-size:2rem;font-weight:400;color:#c9a27e}
p{margin:0 0 .75rem}
a{color:#fff}
</style>
</head>
<body>
<section><h1>This page has been removed</h1><p>It is no longer available.</p><a href="/en">Go to the home page</a></section>
<section lang="ar" dir="rtl"><h2>تمت إزالة هذه الصفحة</h2><p>لم تعد هذه الصفحة متاحة.</p><a href="/ar">الذهاب إلى الصفحة الرئيسية</a></section>
</body>
</html>`;

function applyRedirect(req: NextRequest, rule: RedirectRule) {
  if (rule.statusCode === 410) {
    return new NextResponse(req.method === "HEAD" ? null : GONE_HTML, { status: 410, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  const url = new URL(rule.destination, req.url);
  // ?utm_source=… and the like follow the visitor; the destination's own values win
  const own = new Set(url.searchParams.keys());
  req.nextUrl.searchParams.forEach((value, key) => {
    if (!own.has(key)) url.searchParams.append(key, value);
  });
  const res = NextResponse.redirect(url, rule.statusCode);
  // Browsers keep permanent redirects forever unless told otherwise: an hour lets a correction reach them
  if (rule.statusCode === 301 || rule.statusCode === 308) res.headers.set("Cache-Control", "public, max-age=3600");
  return res;
}

/**
 * - /admin/**: requires a valid session JWT (login page excepted). Pages and actions
 *   re-check the account and its role with requireUser(); this only keeps anonymous visitors out early.
 * - redirects managed on Dashboard → Redirects.
 * - everything else: next-intl locale negotiation (`/` → `/en` or `/ar`).
 */
export default auth(async (req) => {
  const { pathname, search, searchParams } = req.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLogin = pathname === "/admin/login";
    if (!req.auth && !isLogin) {
      const url = new URL("/admin/login", req.url);
      url.searchParams.set("callbackUrl", pathname + search);
      return NextResponse.redirect(url);
    }
    // `expired`: the account was deactivated or deleted, so its session cookie must not send it back
    if (req.auth && isLogin && !searchParams.has("expired")) return NextResponse.redirect(new URL("/admin", req.url));
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    const rule = await findRedirect(pathname);
    if (rule) return applyRedirect(req, rule);
  }

  // Addresses with a file extension come here only for the redirects (/about.html): they have no language
  if (pathname.includes(".")) return NextResponse.next();

  return intl(req);
});

export const config = {
  // Skip Next internals, API routes, uploads and the site's own files
  matcher: [
    "/((?!(?:api|uploads|_next|_vercel|images|brand|og|site-icon)(?:/|$)|(?:sitemap\\.xml|robots\\.txt|favicon\\.ico)$).*)",
  ],
};
