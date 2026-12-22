import { createApp } from "./app.js";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { z } from "zod";
const local =
  process.argv.includes("--local") && process.env.NODE_ENV !== "production";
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
const key = z
  .string()
  .min(32)
  .parse(local ? randomBytes(32).toString("hex") : process.env.JWT_SECRET);
if (local) {
  const { MongoMemoryServer } = await import("mongodb-memory-server-core");
  const persistent = !demo && !process.argv.includes("--temporary");
  if (persistent) mkdirSync(".local-db", { recursive: true });
  const db = await MongoMemoryServer.create({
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
const app = createApp(origin, key, demo);
if (demo) {
  const { seed } = await import("../scripts/seed.js");
  await seed(app);
}
app.listen(port, local ? "127.0.0.1" : "0.0.0.0", () => console.log(origin));
