import { it, expect } from "vitest";
import { nextMonth } from "./extras.js";
it("restores day 31 after a leap February", () => {
  expect(nextMonth("2028-01-31", 31)).toBe("2028-02-29");
  expect(nextMonth("2028-02-29", 31)).toBe("2028-03-31");
});
