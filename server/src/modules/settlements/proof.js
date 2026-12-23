import { z } from "zod";
import { check } from "../../middleware/errors.js";

export const MAX_PROOF_BYTES = 512_000;
export const MAX_PROOF_REQUEST_BYTES = 786_432;

export const proofSchema = z.strictObject({
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  base64: z.string().min(16).max(700_000),
});

export function detectImageMime(buf) {
  if (!buf || buf.length < 12) return null;
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  )
    return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)
    return "image/jpeg";
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  )
    return "image/webp";
  return null;
}

export function decodeProof(input) {
  const parsed = proofSchema.parse(input);
  const clean = parsed.base64.replace(/\s+/g, "");
  check(/^[A-Za-z0-9+/]+={0,2}$/.test(clean), "Invalid image encoding", 400);
  const data = Buffer.from(clean, "base64");
  check(
    data.length > 0 && data.length <= MAX_PROOF_BYTES,
    "Screenshot must be 500 KB or smaller after compression",
    413,
  );
  const detected = detectImageMime(data);
  check(
    detected === parsed.mimeType,
    "Unsupported or invalid image file (use PNG, JPEG, or WebP)",
    400,
  );
  return { mimeType: detected, size: data.length, data };
}

export function toImageBuffer(raw) {
  return Buffer.isBuffer(raw)
    ? raw
    : typeof raw?.value === "function"
      ? raw.value(true)
      : Buffer.from(raw.buffer, raw.byteOffset || 0, raw.byteLength ?? raw.length);
}

export function isProofUploadPath(pathname) {
  return (
    pathname === "/api/auth/profile/qr" ||
    /^\/api\/households\/[a-f0-9]{24}\/settlements(\/[a-f0-9]{24}\/proof)?$/.test(
      pathname,
    )
  );
}
