import mongoose from "mongoose";

/**
 * Lazy cached Mongoose connector for serverless runtimes (e.g. Vercel).
 * When Express (server/src/server.js) already connected, this returns immediately.
 */
export async function connectDb() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is not configured");
  if (!/^mongodb(\+srv)?:\/\//.test(uri))
    throw new Error("MONGO_URI must start with mongodb:// or mongodb+srv://");
  globalThis.__splitstayDb ??= mongoose
    .connect(uri, { bufferCommands: false, maxPoolSize: 5 })
    .catch((err) => {
      globalThis.__splitstayDb = undefined;
      throw err;
    });
  await globalThis.__splitstayDb;
  return mongoose.connection;
}
