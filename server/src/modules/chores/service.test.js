import { it, expect } from "vitest";
import { complete } from "./service.js";
it("wraps rotation at year end", () => {
  const task = { uid: "b", due: "2026-12-31", days: 1 };
  complete(task, [{ uid: "a" }, { uid: "b" }]);
  expect(task).toMatchObject({ uid: "a", due: "2027-01-01" });
});
