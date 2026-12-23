import { describe, expect, it } from "vitest";
import {
  applyOptimisticUpdate,
  isOptimisticResource,
} from "../../client/src/app/optimistic.js";

const user = { id: "u1", name: "Ananya" };
const base = {
  notes: [{ _id: "n1", text: "Existing", author: "Kabir", uid: "u2", pinned: false }],
  shopping: [{ _id: "s1", title: "Milk" }],
  chores: [{ _id: "c1", title: "Sweep", uid: "u1", due: "2026-12-23", days: 7, done: false }],
};

describe("optimistic household updates", () => {
  it("never optimistically updates financial endpoints", () => {
    expect(isOptimisticResource("households/h1/expenses", "h1")).toBe(false);
    expect(isOptimisticResource("households/h1/settlements", "h1")).toBe(false);
    expect(isOptimisticResource("households/h1/notes", "h1")).toBe(true);
    expect(isOptimisticResource("households/other/notes", "h1")).toBe(false);
  });

  it("prepends posted note and keeps pinned notes sorted first", () => {
    const next = applyOptimisticUpdate(
      base,
      "households/h1/notes",
      { text: "Gas tomorrow", pinned: true },
      "POST",
      user,
    );
    expect(next.notes[0]).toMatchObject({
      text: "Gas tomorrow",
      author: "Ananya",
      pinned: true,
      isOptimistic: true,
    });
    expect(next.notes).toHaveLength(2);
  });

  it("marks chore done optimistically on PATCH completion without touching balances", () => {
    const next = applyOptimisticUpdate(
      base,
      "households/h1/chores/c1/completion",
      {},
      "PATCH",
      user,
    );
    expect(next.chores[0].done).toBe(true);
    expect(next.chores[0].isOptimistic).toBe(true);
    expect(base.chores[0].done).toBe(false);
  });

  it("adds and deletes shopping items optimistically", () => {
    const added = applyOptimisticUpdate(
      base,
      "households/h1/shopping-items",
      { title: "Eggs" },
      "POST",
      user,
    );
    expect(added.shopping[0]).toMatchObject({ title: "Eggs", isOptimistic: true });
    const removed = applyOptimisticUpdate(
      added,
      "households/h1/shopping-items/s1",
      undefined,
      "DELETE",
      user,
    );
    expect(removed.shopping.some((s) => s._id === "s1")).toBe(false);
  });
});
