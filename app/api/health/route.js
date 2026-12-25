import mongoose from "mongoose";

export const dynamic = "force-dynamic";

const HEADERS = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export function GET() {
  let connected;
  try {
    connected = mongoose.connection?.readyState === 1;
  } catch {
    connected = false;
  }
  return Response.json(
    connected
      ? { status: "ok", db: "connected" }
      : { status: "degraded", db: "disconnected" },
    { status: connected ? 200 : 503, headers: HEADERS },
  );
}
