import express from "express";
import helmet from "helmet";
import { randomBytes } from "node:crypto";
import { limit } from "./middleware/limit.js";

/** One HTTP origin for Next pages, assets and route handlers. */
export function createApp(origin, handle, dev) {
  const app = express();
  app.disable("x-powered-by");
  const secure = origin.startsWith("https:");
  app.use((req, res, next) => {
    res.locals.nonce = randomBytes(18).toString("base64");
    next();
  });
  app.use(
    helmet({
      strictTransportSecurity: secure ? undefined : false,
      contentSecurityPolicy: {
        directives: {
          scriptSrc: [
            "'self'",
            (req, res) => "'nonce-" + res.locals.nonce + "'",
            ...(dev ? ["'unsafe-eval'"] : []),
          ],
          upgradeInsecureRequests: secure ? [] : null,
        },
      },
    }),
  );
  app.use((req, res, next) => {
    req.headers["content-security-policy"] = res.getHeader(
      "Content-Security-Policy",
    );
    if (req.path !== "/" && !req.path.startsWith("/_next/"))
      res.set("X-Robots-Tag", "noindex, nofollow");
    next();
  });
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (!["GET", "HEAD"].includes(req.method)) {
      if (Number(req.get("content-length")) > 16384)
        return res.status(413).json({ error: "Request too large" });
    }
    next();
  });
  app.post(
    ["/api/auth/login", "/api/auth/register", "/api/demo/flatmates"],
    limit(),
  );
  app.post(["/api/households/join", "/api/households/:id/invites"], limit());
  app.use((req, res) => handle(req, res));
  return app;
}
