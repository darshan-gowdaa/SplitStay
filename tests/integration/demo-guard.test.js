import { describe, expect, it, vi } from "vitest";
import { DEMO_NAMES, ensureLiveDemo } from "../../server/scripts/seed.js";
import { User } from "../../server/src/modules/auth/model.js";
import { Flat } from "../../server/src/modules/households/model.js";
import { readFileSync } from "node:fs";

describe("live demo configuration & safety contract", () => {
  it("loads existing demo users and households with two batched reads", async () => {
    const users = DEMO_NAMES.map((name) => ({
      id: name,
      name,
      email: name.toLowerCase() + "@demo.splitstay.invalid",
    }));
    const userRead = vi.spyOn(User, "find").mockResolvedValue(users);
    const flatRead = vi.spyOn(Flat, "find").mockResolvedValue([
      { id: "main", name: "Gulmohar House" },
      { id: "empty", name: "New flat" },
    ]);
    try {
      expect(await ensureLiveDemo()).toEqual({ users, flatId: "main" });
      expect(userRead).toHaveBeenCalledTimes(1);
      expect(flatRead).toHaveBeenCalledTimes(1);
    } finally {
      userRead.mockRestore();
      flatRead.mockRestore();
    }
  });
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
