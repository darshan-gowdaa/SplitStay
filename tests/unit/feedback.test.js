import { describe, expect, it } from "vitest";
import { notice } from "../../client/src/lib/feedback.js";

describe("audio feedback safety contract", () => {
  it("never assigns completion sound to pending or rejected payments", () => {
    expect(
      notice({ path: "households/x/settlements", data: { total: 100 }, method: "POST" })[2],
    ).toBeNull();
    expect(
      notice({ path: "households/x/settlements/y", data: { status: "rejected" }, method: "PATCH" })[2],
    ).toBeNull();
  });

  it("plays distinct sounds only for server-confirmed actions", () => {
    expect(
      notice({ path: "households/x/settlements/y", data: { status: "confirmed" }, method: "PATCH" })[2],
    ).toBe("confirmed");
    expect(
      notice({ path: "households/x/chores/y/completion", data: {}, method: "PATCH" })[2],
    ).toBe("chore");
    expect(
      notice({ path: "households/x/invites", data: {}, method: "POST" })[2],
    ).toBeNull();
    expect(
      notice({ path: "households/x/expenses/y", data: undefined, method: "DELETE" })[2],
    ).toBe("delete");
  });
});
