import { describe, expect, it } from "vitest";
import { computeHarmony } from "../../client/src/features/dashboard/Harmony.jsx";

describe("computeHarmony cooperative gamification", () => {
  it("handles empty household cleanly with 100% calm baseline and 0 unlocked", () => {
    const res = computeHarmony({ expenses: [], chores: [], payments: [], balances: {} }, "2026-12-22");
    expect(res.score).toBe(100);
    expect(res.earnedCount).toBe(0);
    expect(res.allSettled).toBe(false);
  });

  it("unlocks ethical milestones accurately without punitive scoring", () => {
    const res = computeHarmony(
      {
        expenses: [
          { payer: "a", disputed: false, next: "2027-01-01" },
          { payer: "b", disputed: false },
          { payer: "c", disputed: false },
        ],
        chores: [
          { done: true, due: "2026-12-20" },
          { done: false, due: "2026-12-24" },
          { done: false, due: "2026-12-25" },
          { done: false, due: "2026-12-20" },
        ],
        payments: [{ status: "confirmed" }],
        balances: { a: 0, b: 0, c: 0 },
      },
      "2026-12-22",
    );
    expect(res.allSettled).toBe(true);
    expect(res.earnedCount).toBe(6);
    expect(res.chorePct).toBe(75);
    expect(res.clarityPct).toBe(100);
    expect(res.settledPct).toBe(100);
    expect(res.score).toBe(92);
  });
});
