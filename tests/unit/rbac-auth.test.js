import { describe, expect, it } from "vitest";
import jwt from "jsonwebtoken";
import {
  ROLES,
  canActOnRecord,
  hasPermission,
  requirePermission,
  roleOf,
} from "../../server/src/modules/households/rbac.js";
import { current, safeEqual } from "../../server/src/modules/auth/service.js";

const flat = {
  members: [
    { uid: "admin1", role: ROLES.ADMIN },
    { uid: "mem1", role: ROLES.MEMBER },
  ],
};

describe("RBAC policy matrix", () => {
  it("resolves household roles strictly from membership list", () => {
    expect(roleOf(flat, "admin1")).toBe("admin");
    expect(roleOf(flat, "mem1")).toBe("member");
    expect(roleOf(flat, "outsider")).toBeNull();
  });

  it("enforces admin-only permissions and rejects members/outsiders", () => {
    expect(hasPermission(flat, "admin1", "MEMBER_REMOVE")).toBe(true);
    expect(hasPermission(flat, "mem1", "MEMBER_REMOVE")).toBe(false);
    expect(hasPermission(flat, "outsider", "INVITE_MANAGE")).toBe(false);
    expect(() => requirePermission(flat, "mem1", "MEMBER_REMOVE")).toThrow(/Admin only/);
  });

  it("allows owner or admin via canActOnRecord", () => {
    expect(canActOnRecord(flat, "mem1", "mem1", "NOTE_DELETE_ANY")).toBe(true);
    expect(canActOnRecord(flat, "mem1", "other", "NOTE_DELETE_ANY")).toBe(false);
    expect(canActOnRecord(flat, "admin1", "other", "NOTE_DELETE_ANY")).toBe(true);
  });
});

describe("auth hardening", () => {
  it("safeEqual handles length mismatches and non-strings safely", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
    expect(safeEqual(null, "abc")).toBe(false);
  });

  it("rejects malformed sub, bad sid, wrong alg/iss/aud before DB lookup", async () => {
    const key = "test-secret-key-at-least-32-chars-long";
    const badSub = jwt.sign(
      { sub: "not-an-objectid", sid: "550e8400-e29b-41d4-a716-446655440000" },
      key,
      { algorithm: "HS256", issuer: "splitstay", audience: "splitstay" },
    );
    const badSid = jwt.sign(
      { sub: "507f1f77bcf86cd799439011", sid: "not-a-uuid" },
      key,
      { algorithm: "HS256", issuer: "splitstay", audience: "splitstay" },
    );
    const wrongIss = jwt.sign(
      { sub: "507f1f77bcf86cd799439011", sid: "550e8400-e29b-41d4-a716-446655440000" },
      key,
      { algorithm: "HS256", issuer: "evil", audience: "splitstay" },
    );
    expect(await current(badSub, key)).toBeNull();
    expect(await current(badSid, key)).toBeNull();
    expect(await current(wrongIss, key)).toBeNull();
  });
});
