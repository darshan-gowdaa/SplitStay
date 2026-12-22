import { Router } from "express";
import { enter, scope, read, issue, write } from "./controller.js";
import { limit } from "../../middleware/limit.js";
export const flats = Router()
  .post("/", enter)
  .post("/join", limit(), enter)
  .use("/:id", scope)
  .get("/:id", read)
  .post("/:id/invites", limit(), issue)
  .post(
    ["/:id/shopping", "/:id/expenses", "/:id/payments", "/:id/chores"],
    write,
  )
  .patch(
    [
      "/:id/discussion/:item",
      "/:id/monthly/:item",
      "/:id/shopping/:item",
      "/:id/expenses/:item",
      "/:id/payments/:item",
      "/:id/chores/:item",
    ],
    write,
  )
  .delete(["/:id/expenses/:item", "/:id/members/:item"], write);
