import { expect, it } from "vitest";
import { browseExpenses } from "./service.js";

const flat = {
  members: [{ uid: "a", name: "Nila" }],
  expenses: Array.from({ length: 42 }, (_, i) => ({
    title: "Water",
    payer: i % 2 ? "a" : "b",
    total: i + 1,
    date: i === 41 ? "2026-11-01" : "2026-12-01",
    disputed: i === 39,
  })),
};
it("filters and totals every matching bill before pagination", () => {
  const result = browseExpenses(flat, "a", {
    q: "NILA",
    sort: "highest",
    page: "1",
  });
  expect(result.rows.map((e) => e.total)).toEqual([2]);
  expect(result.total).toBe(462);
  expect(result.counts).toEqual({ all: 21, mine: 21, monthly: 0, disputed: 1 });
  expect(
    browseExpenses(flat, "a", { month: "2026-12", filter: "mine" }).total,
  ).toBe(420);
  expect(browseExpenses(flat, "a", { filter: "disputed", page: 3 }).page).toBe(
    0,
  );
  expect(flat.expenses[0].total).toBe(1);
});
it("rejects unsupported filters, dates and query operators", () => {
  for (const input of [
    { filter: "toString" },
    { month: "2026-13" },
    { q: { $ne: "" } },
    { "q[$ne]": "x" },
  ])
    expect(() => browseExpenses(flat, "a", input)).toThrow();
});
it("uses deterministic _id tie-breakers for equal sort keys", () => {
  const tied = {
    members: [{ uid: "a", name: "Nila" }],
    expenses: [
      { _id: "000000000000000000000002", title: "Tea", payer: "a", total: 100, date: "2026-12-01" },
      { _id: "000000000000000000000001", title: "Tea", payer: "a", total: 100, date: "2026-12-01" },
      { _id: "000000000000000000000003", title: "Tea", payer: "a", total: 100, date: "2026-12-01" },
    ],
  };
  const ids = (sort) => browseExpenses(tied, "a", { sort }).rows.map((e) => e._id);
  const desc = [
    "000000000000000000000003",
    "000000000000000000000002",
    "000000000000000000000001",
  ];
  expect(ids("newest")).toEqual(desc);
  expect(ids("oldest")).toEqual([...desc].reverse());
  expect(ids("highest")).toEqual(desc);
  expect(ids("lowest")).toEqual(desc);
  expect(ids("title")).toEqual(desc);
});
