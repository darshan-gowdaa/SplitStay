import { NextResponse } from "next/server";

/**
 * Mirrors core Express security headers for serverless deployments (e.g. Vercel).
 * Express (server/src/app.js) also runs these when hosting with `npm start`.
 */
export function proxy(request) {
  const { pathname } = request.nextUrl;
  const protectedPage = pathname === "/households" || pathname.startsWith("/households/") || pathname === "/onboarding";
  const response = protectedPage && !request.cookies.get("session")?.value
    ? NextResponse.redirect(new URL("/login", request.url))
    : NextResponse.next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  if (pathname !== "/" && !pathname.startsWith("/_next/")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  if (protectedPage || pathname.startsWith("/api/")) {
    response.headers.set("Cache-Control", "private, no-store");
  } else if (pathname === "/" || pathname === "/demo") {
    response.headers.set("Cache-Control", "private, no-cache");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
