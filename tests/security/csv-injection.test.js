import { describe, expect, it } from "vitest";
import { csv } from "../../server/src/modules/expenses/reports.js";

describe("CSV formula injection defense", () => {
  it("neutralizes ASCII, whitespace-prefixed, and full-width formula payloads", () => {
    const payloads = [
      "=CMD|' /C calc'!A0",
      " +SUM(A1:A2)",
      "\t-1+1",
      "@HYPERLINK(\"https://evil.example\")",
      "＝SUM(1,1)",
      "＋1",
      "＠evil",
      "－9",
      "line1\r\n=1+1",
      '"quoted"=1',
    ];
    const flat = {
      members: [{ uid: "u1", name: "Safe" }],
      payments: [],
      expenses: payloads.map((title, i) => ({
        date: "2026-12-22",
        title,
        category: "Test",
        payer: "u1",
        total: 100 + i,
      })),
    };
    const rows = csv(flat).split("\r\n").slice(1);
    expect(rows).toHaveLength(payloads.length);
    for (const row of rows) {
      const cells = row.match(/"(?:[^"]|"")*"/g);
      const expenseCell = cells[1].slice(1, -1);
      expect(/^\s*[=+\-@＝＋＠－]/.test(expenseCell)).toBe(false);
    }
  });
});
