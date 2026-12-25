import express from "express";
import helmet from "helmet";
import { randomBytes } from "node:crypto";
import { limit } from "./middleware/limit.js";
import {
  isProofUploadPath,
  MAX_PROOF_REQUEST_BYTES,
} from "./modules/settlements/proof.js";

/** One HTTP origin for Next pages, assets and route handlers. */
export function createApp(origin, handle, dev) {
  const app = express();
  app.disable("x-powered-by");
  if (process.env.TRUST_PROXY === "1" || process.env.TRUST_PROXY === "true")
    app.set("trust proxy", 1);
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
    if (req.method === "GET" && (req.path === "/" || req.path === "/demo")) {
      const writeHead = res.writeHead.bind(res);
      res.writeHead = (...args) => {
        res.setHeader("Cache-Control", "private, no-cache");
        return writeHead(...args);
      };
    }
    next();
  });
  app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (!["GET", "HEAD"].includes(req.method)) {
      const cap =
        req.method === "POST" && isProofUploadPath("/api" + req.path)
          ? MAX_PROOF_REQUEST_BYTES
          : 16384;
      if (Number(req.get("content-length")) > cap)
        return res.status(413).json({ error: "Request too large" });
    }
    next();
  });
  app.post(
    ["/api/auth/login", "/api/auth/register", "/api/demo/flatmates"],
    limit(),
  );
  app.post(["/api/households/join", "/api/households/:id/invites"], limit());
  app.post("/api/auth/profile/qr", limit(20, 600000));
  app.get("/api/auth/profile/qr", limit(60, 60000));
  app.delete("/api/auth/profile/qr", limit(20, 600000));
  app.patch("/api/auth/profile", limit(30, 600000));
  app.get("/api/auth/received-proofs", limit(60, 60000));
  const writeLimit = limit(120, 60000);
  app.all("/api/households{/*rest}", (req, res, next) =>
    ["GET", "HEAD"].includes(req.method) ? next() : writeLimit(req, res, next),
  );
  app.get("/api/households/:id/expenses.csv", limit(30, 600000));
  app.use((req, res) => handle(req, res));
  return app;
}
