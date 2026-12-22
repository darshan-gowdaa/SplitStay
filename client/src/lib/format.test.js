import { describe, expect, it } from "vitest";
import {
  paise,
  tryPaise,
  rupees,
  monthLabel,
  categoryIcon,
} from "./format.js";

describe("format helpers", () => {
  it("parses valid INR decimal strings strictly to integer paise", () => {
    expect(paise("0")).toBe(0);
    expect(paise("90")).toBe(9000);
    expect(paise("90.5")).toBe(9050);
    expect(paise("90.05")).toBe(9005);
    expect(paise("1234.56")).toBe(123456);
    expect(paise(" 10.20 ")).toBe(1020);
  });
  it("rejects >2 decimal places, negatives, empty and malformed values", () => {
    for (const bad of ["10.123", "-5", "", undefined, null, "abc", "10.", ".5", "1e2"]) {
      expect(() => paise(bad)).toThrow();
      expect(tryPaise(bad)).toBeNull();
    }
  });
  it("formats INR and month labels without UTC rollover", () => {
    expect(rupees(125000)).toContain("1,250.00");
    expect(monthLabel("2026-01")).toBe("January 2026");
    expect(monthLabel("2026-12")).toBe("December 2026");
  });
  it("maps known categories and falls back cleanly", () => {
    expect(categoryIcon("Groceries")).toBe("shopping_basket");
    expect(categoryIcon("Unknown")).toBe("receipt_long");
  });
});
