import { describe, expect, it } from "vitest";
import { itemizeSplit, receiptPreview } from "../../client/src/features/expenses/Itemizer.jsx";

describe("Itemized receipt GST/tip splitter", () => {
  it("rounds half a paisa up and breaks ties by member ID", () => {
    const items = [{ cost: "25", who: ["b", "a"] }];
    const { result } = receiptPreview(items, "1.14", "0", ["b", "a"]);
    expect(result.taxPaise).toBe(29);
    expect(result.perMember).toEqual({ a: 1265, b: 1264 });
  });

  it.each([
    ["2", [], "5", "0"],
    ["2.345", ["a"], "5", "0"],
    ["2", ["a"], "-1", "0"],
    ["2", ["a"], "5", "oops"],
    ["100000000", ["a"], "5", "0"],
  ])("blocks partial totals for incomplete or invalid receipts", (cost, who, tax, tip) => {
    const items = [{ cost: "10", who: ["a"] }, { cost, who }];
    const preview = receiptPreview(items, tax, tip, ["a"]);
    expect(preview.error).toBeTruthy();
    expect(preview.result).toBeUndefined();
  });

  it("conserves every paisa across uneven shared items, GST, and tip", () => {
    const members = ["u1", "u2", "u3"];
    const res = itemizeSplit(
      [
        { costPaise: 33300, who: ["u1", "u2", "u3"] },
        { costPaise: 25000, who: ["u1", "u2"] },
        { costPaise: 19900, who: ["u3"] },
      ],
      5,
      4500,
      members,
    );
    const sum = Object.values(res.perMember).reduce((a, b) => a + b, 0);
    expect(res.subtotal).toBe(78200);
    expect(res.taxPaise).toBe(3910);
    expect(res.grandTotal).toBe(86610);
    expect(sum).toBe(res.grandTotal);
  });

  it("handles zero tax/tip and ignores empty or zero-cost items", () => {
    const res = itemizeSplit(
      [
        { costPaise: 0, who: ["u1"] },
        { costPaise: 10000, who: ["u1", "u2"] },
      ],
      0,
      0,
      ["u1", "u2"],
    );
    expect(res.grandTotal).toBe(10000);
    expect(res.perMember).toEqual({ u1: 5000, u2: 5000 });
  });
});
