import { describe, expect, it } from "vitest";
import { allocatePaise } from "./money.js";

describe("allocatePaise", () => {
  it("distributes leftover paise deterministically by ID", () => {
    expect(
      allocatePaise(100, [
        { id: "b", weight: 1 },
        { id: "a", weight: 1 },
        { id: "c", weight: 1 },
      ]),
    ).toEqual([
      { id: "b", amount: 33 },
      { id: "a", amount: 34 },
      { id: "c", amount: 33 },
    ]);
  });
  it("handles weighted and very large safe integer amounts exactly", () => {
    const total = Number.MAX_SAFE_INTEGER;
    const allocations = allocatePaise(total, [
      { id: "a", weight: 1 },
      { id: "b", weight: 2 },
    ]);
    expect(allocations.map((item) => item.amount)).toEqual([
      3002399751580330, 6004799503160661,
    ]);
    expect(allocations.reduce((sum, item) => sum + item.amount, 0)).toBe(total);
  });
  it("rejects duplicate members and invalid weights", () => {
    expect(() =>
      allocatePaise(10, [
        { id: "a", weight: 1 },
        { id: "a", weight: 1 },
      ]),
    ).toThrow();
    expect(() => allocatePaise(10, [{ id: "a", weight: 0 }])).toThrow();
    expect(() => allocatePaise(1.1, [{ id: "a", weight: 1 }])).toThrow();
  });
});
