import { describe, expect, it } from "vitest";
import { DEMO_NAMES, ensureLiveDemo } from "../../server/scripts/seed.js";
import { readFileSync } from "node:fs";

describe("live demo configuration & safety contract", () => {
  it("exports 5 unique fictional demo flatmates and ensureLiveDemo helper", () => {
    expect(DEMO_NAMES).toEqual(["Ananya", "Kabir", "Meera", "Rohan", "Isha"]);
    expect(new Set(DEMO_NAMES).size).toBe(5);
    expect(typeof ensureLiveDemo).toBe("function");
  });

  it("gates hosted demo route behind explicit ENABLE_DEMO === 'true'", () => {
    const src = readFileSync("app/api/demo/flatmates/route.js", "utf8");
    expect(src).toContain('process.env.ENABLE_DEMO === "true"');
    expect(src).toContain("Demo unavailable");
  });
});
