import { describe, expect, it } from "vitest";
import {
  decodeProof,
  detectImageMime,
  isProofUploadPath,
  toImageBuffer,
} from "../../server/src/modules/settlements/proof.js";
import { settle } from "../../server/src/modules/settlements/service.js";

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  0x49, 0x48, 0x44, 0x52,
]);
const VALID_JPEG = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
  0x01, 0x01, 0x00, 0x48,
]);
const VALID_WEBP = Buffer.from("RIFF\x24\x00\x00\x00WEBPVP8 \x18\x00\x00\x00", "binary");

describe("UPI payment screenshot proof validation", () => {
  it("accepts genuine PNG, JPEG, and WebP magic bytes", () => {
    expect(detectImageMime(VALID_PNG)).toBe("image/png");
    expect(detectImageMime(VALID_JPEG)).toBe("image/jpeg");
    expect(detectImageMime(VALID_WEBP)).toBe("image/webp");
    const decoded = decodeProof({
      mimeType: "image/png",
      base64: VALID_PNG.toString("base64"),
    });
    expect(decoded.size).toBe(VALID_PNG.length);
  });

  it("rejects mismatched MIME or spoofed SVG/HTML payloads", () => {
    const svg = Buffer.from("<svg onload=alert(1)></svg>");
    expect(detectImageMime(svg)).toBeNull();
    expect(() =>
      decodeProof({ mimeType: "image/png", base64: svg.toString("base64") }),
    ).toThrow(/Unsupported or invalid image/);
    expect(() =>
      decodeProof({
        mimeType: "image/jpeg",
        base64: VALID_PNG.toString("base64"),
      }),
    ).toThrow(/Unsupported or invalid image/);
  });

  it("scopes larger request bodies strictly to settlement proof and profile QR routes", () => {
    const hid = "a".repeat(24);
    const pid = "b".repeat(24);
    expect(isProofUploadPath(`/api/households/${hid}/settlements`)).toBe(true);
    expect(
      isProofUploadPath(`/api/households/${hid}/settlements/${pid}/proof`),
    ).toBe(true);
    expect(isProofUploadPath("/api/auth/profile/qr")).toBe(true);
    expect(isProofUploadPath(`/api/households/${hid}/expenses`)).toBe(false);
    expect(isProofUploadPath("/api/auth/profile")).toBe(false);
    expect(isProofUploadPath("/api/auth/login")).toBe(false);
  });

  it("converts Buffer, BSON-like value(), and typed array views safely", () => {
    expect(toImageBuffer(VALID_PNG).equals(VALID_PNG)).toBe(true);
    expect(toImageBuffer({ value: () => VALID_PNG }).equals(VALID_PNG)).toBe(true);
    const view = new Uint8Array(VALID_PNG.buffer, VALID_PNG.byteOffset, VALID_PNG.byteLength);
    expect(toImageBuffer(view).equals(VALID_PNG)).toBe(true);
  });

  it("rejects duplicate non-rejected UTR references in same household", () => {
    const flat = {
      members: [{ uid: "u1" }, { uid: "u2" }],
      expenses: [
        {
          payer: "u2",
          total: 10000,
          parts: [
            { id: "u1", amount: 5000 },
            { id: "u2", amount: 5000 },
          ],
        },
      ],
      payments: [
        {
          payer: "u1",
          receiver: "u2",
          total: 1000,
          status: "confirmed",
          utr: "435612345678",
        },
      ],
    };
    expect(() =>
      settle(flat, { id: "u1" }, {
        receiver: "u2",
        total: 1000,
        utr: "435612345678",
      }),
    ).toThrow(/UTR reference was already used/);
  });
});
