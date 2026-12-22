import { describe, expect, it } from "vitest";
import { allocatePaise } from "../../shared/money.js";
import { split, ledger } from "../../shared/ledger.js";

describe("financial invariants", () => {
  it("handles zero, 1 paisa, single member, and prime divisions", () => {
    expect(allocatePaise(0, [{ id: "a", weight: 1 }])).toEqual([
      { id: "a", amount: 0 },
    ]);
    expect(
      allocatePaise(1, [
        { id: "b", weight: 1 },
        { id: "a", weight: 1 },
      ]),
    ).toEqual([
      { id: "b", amount: 0 },
      { id: "a", amount: 1 },
    ]);
    const seven = allocatePaise(1000, [
      { id: "m1", weight: 1 },
      { id: "m2", weight: 1 },
      { id: "m3", weight: 1 },
      { id: "m4", weight: 1 },
      { id: "m5", weight: 1 },
      { id: "m6", weight: 1 },
      { id: "m7", weight: 1 },
    ]);
    expect(seven.reduce((s, p) => s + p.amount, 0)).toBe(1000);
    expect(seven.filter((p) => p.amount === 143)).toHaveLength(6);
    expect(seven.filter((p) => p.amount === 142)).toHaveLength(1);
  });

  it("handles BigInt weights safely in split()", () => {
    const out = split(100, "shares", [
      { id: "a", weight: 1000000000 },
      { id: "b", weight: 3000000000 },
    ]);
    expect(out).toEqual([
      { id: "a", amount: 25 },
      { id: "b", amount: 75 },
    ]);
  });

  it("keeps rejected and pending settlements strictly outside net balances", () => {
    const flat = {
      members: [{ uid: "a" }, { uid: "b" }],
      expenses: [
        {
          payer: "a",
          total: 200,
          parts: [
            { id: "a", amount: 100 },
            { id: "b", amount: 100 },
          ],
        },
      ],
      payments: [
        { payer: "b", receiver: "a", total: 100, status: "pending" },
        { payer: "b", receiver: "a", total: 100, status: "rejected" },
      ],
    };
    const res = ledger(flat);
    expect(res.balances).toEqual({ a: 100, b: -100 });
    expect(res.transfers).toEqual([{ payer: "b", receiver: "a", total: 100 }]);
  });
});
