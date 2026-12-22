import express from "express";
import helmet from "helmet";
import cookies from "cookie-parser";
import { auth } from "./modules/auth/routes.js";
import { identify } from "./modules/auth/controller.js";
import { flats } from "./modules/households/routes.js";
import { me } from "./modules/households/controller.js";
import { check, errors } from "./middleware/errors.js";
export function createApp(origin, key, demo = false) {
  const app = express();
  Object.assign(app.locals, { key, secure: origin.startsWith("https:") });
  app.use(
    helmet({
      strictTransportSecurity: app.locals.secure ? undefined : false,
      contentSecurityPolicy: {
        directives: { upgradeInsecureRequests: app.locals.secure ? [] : null },
      },
    }),
  );
  app.use(
    "/api",
    (req, res, next) => {
      res.set("Cache-Control", "no-store");
      if (req.method !== "GET")
        check(
          req.get("origin") === origin && req.get("X-SplitStay") === "1",
          "Invalid origin or CSRF header",
          403,
        );
      next();
    },
    express.json({ limit: "16kb" }),
    cookies(),
    identify,
  );
  if (demo)
    app.use("/api/demo", (req, res, next) => app.locals.demo(req, res, next));
  app.use("/api/auth", auth);
  app.get("/api/auth/me", me);
  app.use(
    "/api/households",
    (req, res, next) => {
      check(req.user, "Log in again", 401);
      next();
    },
    flats,
  );
  app.use("/api", (req, res) =>
    res.status(404).json({ error: "Unknown endpoint" }),
  );
  app.use(express.static("client/dist"));
  app.get("/{*path}", (req, res) =>
    res.sendFile("index.html", { root: "client/dist" }),
  );
  return app.use(errors);
}
