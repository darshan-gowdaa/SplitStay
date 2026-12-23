import { expect, it } from "vitest";
import { split, ledger } from "./ledger.js";
it("reconciles the balance breakdown without counting pending or rejected transfers", () => {
  const result = ledger({
    members: [{ uid: "a" }, { uid: "b" }],
    expenses: [
      {
        payer: "a",
        total: 101,
        parts: [
          { id: "a", amount: 51 },
          { id: "b", amount: 50 },
        ],
      },
    ],
    payments: ["pending", "rejected", "confirmed"].map((status) => ({
      payer: "b",
      receiver: "a",
      total: 30,
      status,
    })),
  });
  expect(result.breakdown.a).toEqual({
    paid: 101,
    share: 51,
    sent: 0,
    received: 30,
  });
  expect(result.balances).toEqual({ a: 20, b: -20 });
});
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
it("preserves zero-sum invariant and exact net balances after debt simplification", () => {
  const members = ["a", "b", "c", "d", "e"].map((uid) => ({ uid }));
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed;
  };
  for (let round = 0; round < 50; round++) {
    const expenses = Array.from({ length: 12 }, () => {
      const total = 100 + (rand() % 50000);
      const payer = members[rand() % members.length].uid;
      const parts = split(
        total,
        "equal",
        members.map((m) => ({ id: m.uid, weight: 1 })),
      );
      return { payer, total, parts };
    });
    const { balances, transfers } = ledger({ members, expenses, payments: [] });
    const sum = Object.values(balances).reduce((a, b) => a + b, 0);
    expect(sum).toBe(0);
    const settled = Object.fromEntries(members.map((m) => [m.uid, 0]));
    for (const t of transfers) {
      settled[t.payer] += t.total;
      settled[t.receiver] -= t.total;
    }
    for (const m of members) {
      expect(balances[m.uid] + settled[m.uid]).toBe(0);
    }
  }
});
