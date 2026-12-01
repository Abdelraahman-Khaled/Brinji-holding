import NextAuth from "next-auth";
import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { authConfig } from "./auth.config";
import { routing } from "./i18n/routing";

const { auth } = NextAuth(authConfig);
const intl = createMiddleware(routing);

/**
 * - /admin/**: requires a valid session JWT (login page excepted). Pages and actions
 *   re-check with requireAdmin(); this only keeps anonymous visitors out early.
 * - everything else: next-intl locale negotiation (`/` → `/en` or `/ar`).
 */
export default auth((req) => {
  const { pathname, search } = req.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const isLogin = pathname === "/admin/login";
    if (!req.auth && !isLogin) {
      const url = new URL("/admin/login", req.url);
      url.searchParams.set("callbackUrl", pathname + search);
      return NextResponse.redirect(url);
    }
    if (req.auth && isLogin) return NextResponse.redirect(new URL("/admin", req.url));
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  return intl(req);
});

export const config = {
  // Skip Next internals, API routes, uploaded files and anything with a file extension
  matcher: ["/((?!api|uploads|_next|_vercel|.*\\..*).*)"],
};
