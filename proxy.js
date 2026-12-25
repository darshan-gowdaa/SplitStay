import { NextResponse } from "next/server";

function createNonce() {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

function isHttpsRequest(request) {
  if (request.nextUrl.protocol === "https:") return true;
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim()
    .toLowerCase();
  return forwardedProto === "https";
}

function buildContentSecurityPolicy(nonce, { dev, isHttps }) {
  const scriptSrc = ["'self'", `'nonce-${nonce}'`];
  if (dev) scriptSrc.push("'unsafe-eval'");
  const directives = [
    "default-src 'self'",
    "base-uri 'self'",
    "font-src 'self' https: data:",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "img-src 'self' data: blob:",
    "object-src 'none'",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
  ];
  if (isHttps) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

/**
 * Mirrors core Express security headers for serverless deployments (e.g. Vercel).
 * Express (server/src/app.js) also runs these when hosting with `npm start`.
 */
export function proxy(request) {
  const { pathname } = request.nextUrl;
  const isHttps = isHttpsRequest(request);
  const csp = buildContentSecurityPolicy(createNonce(), {
    dev: process.env.NODE_ENV === "development",
    isHttps,
  });
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy", csp);

  const protectedPage =
    pathname === "/households" ||
    pathname.startsWith("/households/") ||
    pathname === "/onboarding";
  const response =
    protectedPage && !request.cookies.get("session")?.value
      ? NextResponse.redirect(new URL("/login", request.url))
      : NextResponse.next({ request: { headers: requestHeaders } });

  response.headers.set("Content-Security-Policy", csp);
  if (isHttps) {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
  }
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
