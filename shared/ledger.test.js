import { expect, it } from "vitest";
import { split, ledger } from "./ledger.js";
it("checks exact and percentage totals", () => {
  for (const mode of ["exact", "percentage"])
    expect(() => split(100, mode, [{ id: "a", weight: 1 }])).toThrow();
  expect(
    split(101, "percentage", [
      { id: "a", weight: 5000 },
      { id: "b", weight: 5000 },
    ])[0].amount,
  ).toBe(51);
});
it("cancels chains and ignores pending payments", () => {
  const flat = {
    members: [],
    expenses: [
      { payer: "a", total: 50, parts: [{ id: "b", amount: 50 }] },
      { payer: "b", total: 50, parts: [{ id: "c", amount: 50 }] },
    ],
    payments: [{ payer: "c", receiver: "a", total: 50, status: "pending" }],
  };
  expect(ledger(flat).transfers).toEqual([
    { payer: "c", receiver: "a", total: 50 },
  ]);
  flat.payments[0].status = "confirmed";
  expect(ledger(flat).transfers).toEqual([]);
});
