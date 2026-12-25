import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { proxy } from "../../proxy.js";

function parseCsp(header) {
  const directives = new Map();
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [name, ...values] = trimmed.split(/\s+/);
    directives.set(name, values);
  }
  return directives;
}

function makeRequest(url, { headers, cookies } = {}) {
  const reqHeaders = new Headers(headers);
  if (cookies) {
    reqHeaders.set(
      "cookie",
      Object.entries(cookies)
        .map(([k, v]) => `${k}=${v}`)
        .join("; "),
    );
  }
  return new NextRequest(url, { headers: reqHeaders });
}

describe("proxy security headers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sets strict CSP with per-request base64 nonce on both forwarded request and response headers over HTTP", () => {
    vi.stubEnv("NODE_ENV", "production");
    const response = proxy(
      makeRequest("http://localhost:3000/", {
        headers: { "x-custom": "keep" },
      }),
    );

    const cspHeader = response.headers.get("Content-Security-Policy");
    expect(cspHeader).toBeTruthy();
    expect(response.headers.get("x-middleware-request-content-security-policy")).toBe(
      cspHeader,
    );
    expect(response.headers.get("x-middleware-request-x-custom")).toBe("keep");
    expect(response.headers.get("x-middleware-override-headers")?.split(",")).toContain(
      "content-security-policy",
    );

    const csp = parseCsp(cspHeader);
    expect(csp.get("default-src")).toEqual(["'self'"]);
    expect(csp.get("base-uri")).toEqual(["'self'"]);
    expect(csp.get("font-src")).toEqual(["'self'", "https:", "data:"]);
    expect(csp.get("form-action")).toEqual(["'self'"]);
    expect(csp.get("frame-ancestors")).toEqual(["'none'"]);
    expect(csp.get("img-src")).toEqual(["'self'", "data:", "blob:"]);
    expect(csp.get("object-src")).toEqual(["'none'"]);
    expect(csp.get("style-src")).toEqual(["'self'", "'unsafe-inline'"]);
    expect(csp.get("connect-src")).toEqual(["'self'"]);
    expect(csp.has("upgrade-insecure-requests")).toBe(false);

    const scriptSrc = csp.get("script-src");
    expect(scriptSrc).toHaveLength(2);
    expect(scriptSrc[0]).toBe("'self'");
    expect(scriptSrc[1]).toMatch(/^'nonce-[A-Za-z0-9+/]{24}'$/);
    expect(scriptSrc).not.toContain("'unsafe-eval'");

    expect(response.headers.get("Strict-Transport-Security")).toBeNull();
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin",
    );
  });

  it("includes HSTS and upgrade-insecure-requests on HTTPS protocol requests", () => {
    vi.stubEnv("NODE_ENV", "production");
    const response = proxy(makeRequest("https://app.splitstay.example/"));
    const csp = parseCsp(response.headers.get("Content-Security-Policy"));

    expect(response.headers.get("Strict-Transport-Security")).toBe(
      "max-age=31536000; includeSubDomains",
    );
    expect(csp.get("upgrade-insecure-requests")).toEqual([]);
  });

  it("detects HTTPS via x-forwarded-proto and ignores non-https proxy values", () => {
    vi.stubEnv("NODE_ENV", "production");
    const viaHeader = proxy(
      makeRequest("http://app.splitstay.example/", {
        headers: { "x-forwarded-proto": "HTTPS, http" },
      }),
    );
    expect(viaHeader.headers.get("Strict-Transport-Security")).toBe(
      "max-age=31536000; includeSubDomains",
    );
    expect(
      parseCsp(viaHeader.headers.get("Content-Security-Policy")).has(
        "upgrade-insecure-requests",
      ),
    ).toBe(true);

    const plainHttp = proxy(
      makeRequest("http://app.splitstay.example/", {
        headers: { "x-forwarded-proto": "http, https" },
      }),
    );
    expect(plainHttp.headers.get("Strict-Transport-Security")).toBeNull();
    expect(
      parseCsp(plainHttp.headers.get("Content-Security-Policy")).has(
        "upgrade-insecure-requests",
      ),
    ).toBe(false);
  });

  it("generates a unique nonce on every request", () => {
    const nonces = new Set();
    for (let i = 0; i < 20; i += 1) {
      const response = proxy(makeRequest("https://app.splitstay.example/"));
      const scriptSrc = parseCsp(
        response.headers.get("Content-Security-Policy"),
      ).get("script-src");
      nonces.add(scriptSrc[1]);
    }
    expect(nonces.size).toBe(20);
  });

  it("allows 'unsafe-eval' in script-src only when NODE_ENV is development", () => {
    vi.stubEnv("NODE_ENV", "development");
    const devRes = proxy(makeRequest("http://localhost:3000/"));
    const devScriptSrc = parseCsp(
      devRes.headers.get("Content-Security-Policy"),
    ).get("script-src");
    expect(devScriptSrc).toContain("'unsafe-eval'");

    vi.stubEnv("NODE_ENV", "production");
    const prodRes = proxy(makeRequest("http://localhost:3000/"));
    const prodScriptSrc = parseCsp(
      prodRes.headers.get("Content-Security-Policy"),
    ).get("script-src");
    expect(prodScriptSrc).not.toContain("'unsafe-eval'");

    vi.stubEnv("NODE_ENV", "test");
    const testRes = proxy(makeRequest("http://localhost:3000/"));
    const testScriptSrc = parseCsp(
      testRes.headers.get("Content-Security-Policy"),
    ).get("script-src");
    expect(testScriptSrc).not.toContain("'unsafe-eval'");
  });

  it("preserves Cache-Control and redirect behavior across routes", () => {
    const unauthProtected = proxy(
      makeRequest("https://app.splitstay.example/households"),
    );
    expect(unauthProtected.status).toBe(307);
    expect(unauthProtected.headers.get("location")).toBe(
      "https://app.splitstay.example/login",
    );
    expect(unauthProtected.headers.get("Cache-Control")).toBe(
      "private, no-store",
    );
    expect(unauthProtected.headers.get("Content-Security-Policy")).toBeTruthy();
    expect(unauthProtected.headers.get("Strict-Transport-Security")).toBe(
      "max-age=31536000; includeSubDomains",
    );

    const authProtected = proxy(
      makeRequest("http://localhost:3000/households/flat-1", {
        cookies: { session: "tok" },
      }),
    );
    expect(authProtected.status).toBe(200);
    expect(authProtected.headers.get("Cache-Control")).toBe(
      "private, no-store",
    );

    const onboarding = proxy(
      makeRequest("http://localhost:3000/onboarding", {
        cookies: { session: "tok" },
      }),
    );
    expect(onboarding.headers.get("Cache-Control")).toBe("private, no-store");

    const api = proxy(makeRequest("http://localhost:3000/api/auth/me"));
    expect(api.headers.get("Cache-Control")).toBe("private, no-store");

    const home = proxy(makeRequest("http://localhost:3000/"));
    expect(home.headers.get("Cache-Control")).toBe("private, no-cache");

    const demo = proxy(makeRequest("http://localhost:3000/demo"));
    expect(demo.headers.get("Cache-Control")).toBe("private, no-cache");

    const login = proxy(makeRequest("http://localhost:3000/login"));
    expect(login.headers.get("Cache-Control")).toBeNull();
  });

  it("preserves X-Robots-Tag behavior across routes", () => {
    expect(
      proxy(makeRequest("http://localhost:3000/")).headers.get("X-Robots-Tag"),
    ).toBeNull();
    expect(
      proxy(makeRequest("http://localhost:3000/_next/data/foo.json")).headers.get(
        "X-Robots-Tag",
      ),
    ).toBeNull();
    expect(
      proxy(makeRequest("http://localhost:3000/demo")).headers.get(
        "X-Robots-Tag",
      ),
    ).toBe("noindex, nofollow");
    expect(
      proxy(makeRequest("http://localhost:3000/login")).headers.get(
        "X-Robots-Tag",
      ),
    ).toBe("noindex, nofollow");
    expect(
      proxy(makeRequest("http://localhost:3000/households")).headers.get(
        "X-Robots-Tag",
      ),
    ).toBe("noindex, nofollow");
    expect(
      proxy(makeRequest("http://localhost:3000/api/health")).headers.get(
        "X-Robots-Tag",
      ),
    ).toBe("noindex, nofollow");
  });
});
