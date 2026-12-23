import { describe, expect, it } from "vitest";
import { buildUpiQuery } from "../../client/src/features/settlements/UpiSheet.jsx";

describe("buildUpiQuery NPCI format", () => {
  it("encodes receiver UPI ID, name, exact INR decimal amount and note", () => {
    const q = buildUpiQuery("ananya@okhdfcbank", "Ananya Rao", 150050, "SplitStay Gulmohar House");
    const params = new URLSearchParams(q);
    expect(params.get("pa")).toBe("ananya@okhdfcbank");
    expect(params.get("pn")).toBe("Ananya Rao");
    expect(params.get("am")).toBe("1500.50");
    expect(params.get("cu")).toBe("INR");
    expect(params.get("tn")).toBe("SplitStay Gulmohar House");
  });
});
