import { createApp } from "./app.js";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { z } from "zod";
const local = process.argv.includes("--local");
if (local && process.env.NODE_ENV === "production")
  throw Error("Local mode requires a non-production environment");
const demo = local && process.argv.includes("--demo");
const port = z.coerce
  .number()
  .int()
  .min(1)
  .max(65535)
  .parse(process.env.PORT ?? (demo ? 3100 : 3000));
let uri = process.env.MONGO_URI;
const origin = z
  .url({ protocol: /^https?$/ })
  .parse(local ? "http://localhost:" + port : process.env.ORIGIN);
if (new URL(origin).origin !== origin)
  throw Error(
    "ORIGIN must contain only the scheme, hostname and optional port",
  );
const key = z
  .string()
  .min(32)
  .parse(local ? randomBytes(32).toString("hex") : process.env.JWT_SECRET);
let db;
if (local) {
  const { MongoMemoryServer } = await import("mongodb-memory-server-core");
  const persistent = !demo && !process.argv.includes("--temporary");
  if (persistent) mkdirSync(".local-db", { recursive: true });
  db = await MongoMemoryServer.create({
    instance: {
      dbPath: persistent ? ".local-db" : undefined,
      storageEngine: "wiredTiger",
    },
  });
  uri = db.getUri("splitstay");
}
await mongoose.connect(
  z
    .string()
    .regex(/^mongodb(\+srv)?:\/\//)
    .parse(uri),
);
process.env.ORIGIN = origin;
process.env.JWT_SECRET = key;
if (demo) {
  process.env.ENABLE_DEMO = "true";
  const { ensureLiveDemo } = await import("../scripts/seed.js");
  await ensureLiveDemo();
}
const dev = process.argv.includes("--dev") && local;
const { default: next } = await import("next");
const site = next({ dev, hostname: "localhost", port });
await site.prepare();
const app = createApp(origin, site.getRequestHandler(), dev);
const server = app.listen(port, local ? "127.0.0.1" : "0.0.0.0", () => {
  console.log(origin + (demo ? "/demo" : ""));
  process.send?.("ready");
});
let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect().catch(() => {});
  await db?.stop().catch(() => {});
  process.exit(0);
}
process.on("message", (message) => {
  if (message === "stop") shutdown();
});
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
