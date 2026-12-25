import mongoose from "mongoose";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "../../app/api/health/route.js";
import { logError } from "../../server/src/logger.js";
import { errors } from "../../server/src/middleware/errors.js";

function captureStderr() {
  const lines = [];
  const spy = vi.spyOn(process.stderr, "write").mockImplementation((chunk) => {
    lines.push(String(chunk));
    return true;
  });
  return { lines, spy };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("logError", () => {
  it("emits single-line JSON to stderr with level, ts, event, and safe meta", () => {
    const { lines } = captureStderr();
    logError("profile.update_failed", { action: "patch", status: 500 });

    expect(lines).toHaveLength(1);
    expect(lines[0].endsWith("\n")).toBe(true);
    expect(lines[0].slice(0, -1)).not.toContain("\n");

    const parsed = JSON.parse(lines[0]);
    expect(parsed.level).toBe("error");
    expect(parsed.event).toBe("profile.update_failed");
    expect(Number.isNaN(Date.parse(parsed.ts))).toBe(false);
    expect(parsed.action).toBe("patch");
    expect(parsed.status).toBe(500);
  });

  it("coerces Error objects to { errorName, message } without stack traces", () => {
    const { lines } = captureStderr();
    const err = new TypeError("line1\nline2");

    logError("rollback.failed", { error: err });
    logError("direct.error", err);

    const nested = JSON.parse(lines[0]);
    expect(nested.error).toEqual({
      errorName: "TypeError",
      message: "line1\nline2",
    });
    expect(nested.stack).toBeUndefined();
    expect(lines[0].trim()).not.toContain("\n");

    const direct = JSON.parse(lines[1]);
    expect(direct.errorName).toBe("TypeError");
    expect(direct.message).toBe("line1\nline2");
    expect(direct.stack).toBeUndefined();
  });

  it("strips sensitive keys and prevents overriding reserved fields", () => {
    const { lines } = captureStderr();
    logError("auth.error", {
      level: "info",
      ts: "fake",
      event: "override",
      token: "tok",
      accessToken: "atok",
      cookie: "sid=1",
      "set-cookie": "sid=2",
      authorization: "Bearer xyz",
      secret: "shh",
      password: "pw",
      apiKey: "key",
      stack: "at file.js:1",
      session: "sess",
      sessionId: "sid",
      nested: { cookie: "inner", safe: "ok" },
    });

    const parsed = JSON.parse(lines[0]);
    expect(parsed.level).toBe("error");
    expect(parsed.event).toBe("auth.error");
    expect(parsed.ts).not.toBe("fake");
    for (const key of [
      "token",
      "accessToken",
      "cookie",
      "set-cookie",
      "authorization",
      "secret",
      "password",
      "apiKey",
      "stack",
      "session",
      "sessionId",
    ]) {
      expect(parsed).not.toHaveProperty(key);
    }
    expect(parsed.nested).toEqual({ safe: "ok" });
  });

  it("handles circular references without throwing", () => {
    const { lines } = captureStderr();
    const meta = { ok: true };
    meta.self = meta;

    expect(() => logError("circular.meta", meta)).not.toThrow();
    const parsed = JSON.parse(lines[0]);
    expect(parsed.ok).toBe(true);
    expect(parsed.self).toBe("[Circular]");
  });

  it("is used by errors middleware for unexpected 500s without leaking message", async () => {
    const { lines } = captureStderr();
    const res = errors(new Error("secret internal detail"));

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Server error" });
    expect(lines).toHaveLength(1);
    const parsed = JSON.parse(lines[0]);
    expect(parsed.event).toBe("api.request_failed");
    expect(parsed.errorName).toBe("Error");
    expect(parsed.message).toBeUndefined();
    expect(parsed.stack).toBeUndefined();
  });
});

describe("GET /api/health", () => {
  it("returns 200 ok with no-store and noindex headers when connected", async () => {
    vi.spyOn(mongoose, "connection", "get").mockReturnValue({ readyState: 1 });

    const res = await GET();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok", db: "connected" });
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });

  it("returns 503 degraded when disconnected or connecting", async () => {
    const spy = vi
      .spyOn(mongoose, "connection", "get")
      .mockReturnValue({ readyState: 0 });

    const res0 = await GET();
    expect(res0.status).toBe(503);
    expect(await res0.json()).toEqual({
      status: "degraded",
      db: "disconnected",
    });
    expect(res0.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res0.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");

    spy.mockReturnValue({ readyState: 2 });
    const res2 = await GET();
    expect(res2.status).toBe(503);
    expect(await res2.json()).toEqual({
      status: "degraded",
      db: "disconnected",
    });
  });

  it("returns 503 without throwing if mongoose.connection access throws", async () => {
    vi.spyOn(mongoose, "connection", "get").mockImplementation(() => {
      throw new Error("not initialized");
    });

    const res = await GET();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({
      status: "degraded",
      db: "disconnected",
    });
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
  });
});
