import { expect, it } from "vitest";
import { csv, report } from "./reports.js";
it("neutralizes formulas, quotes and embedded newlines across the export", () => {
  const flat = {
    expenses: [
      {
        date: "2026-12-31",
        title: " =SUM(1,2)",
        category: '"\n+1',
        payer: "x",
        total: 20,
      },
    ],
    members: [{ uid: "x", name: "@attack" }],
    payments: [],
  };
  expect(csv(flat).split("\r\n")).toEqual([
    '"Date","Expense","Category","Paid by","Paise"',
    `"2026-12-31","' =SUM(1,2)",""" +1","'@attack","20"`,
  ]);
  expect(report(flat).categories["2026-12"]).toEqual([
    [flat.expenses[0].category, 20],
  ]);
  expect(report(flat).months).toEqual({ "2026-12": 20 });
});
