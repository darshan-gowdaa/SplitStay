import { z } from "zod";
import { check } from "../../middleware/errors.js";
import { expense, money } from "./service.js";
const text = z.string().trim().min(1).max(80);
const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
/** Keep the original day even when a short month clips it. */
export function nextMonth(date, day) {
  const [year, month] = date.split("-").map(Number);
  const end = new Date(Date.UTC(year, month + 1, 0));
  end.setUTCDate(Math.min(day, end.getUTCDate()));
  return end.toISOString().slice(0, 10);
}
export function extra(flat, user, kind, id, input, admin, method = "PATCH") {
  if (kind === "shopping") {
    if (!id) {
      const { title } = z.strictObject({ title: text }).parse(input);
      check(flat.shopping.length < 100, "Shopping list full");
      flat.shopping.unshift({ title });
      return "listed " + title;
    }
    const item = flat.shopping.id(id);
    if (method === "DELETE") {
      check(item, "Item unavailable", 404);
      item.deleteOne();
      return "removed " + item.title + " from shopping list";
    }
    check(item, "Already purchased", 409);
    const { total } = z.strictObject({ total: money }).parse(input);
    const ids = flat.members.map((m) => m.uid);
    expense(flat, user, "POST", {
      title: item.title,
      total,
      ids,
      weights: ids.map(() => 1),
      mode: "equal",
      date: today(),
      category: "Shopping",
      payer: user.id,
    });
    item.deleteOne();
    return "bought " + item.title;
  }
  const bill = flat.expenses.id(id);
  check(bill, "Expense unavailable", 404);
  if (kind === "discussion") {
    const { message, resolve } = z
      .strictObject({ message: text, resolve: z.boolean() })
      .parse(input);
    check(
      !resolve || admin || user.id === bill.creator,
      "Creator or admin only",
      403,
    );
    check(bill.comments.length < 20, "Discussion full");
    bill.comments.push(user.name + " · " + message);
    bill.disputed = !resolve;
    return (resolve ? "resolved " : "questioned ") + bill.title;
  }
  check(admin || user.id === bill.creator, "Creator or admin only", 403);
  const { action, due } = z
    .strictObject({
      due: z.iso.date().optional(),
      action: z.enum(["start", "stop", "generate"]),
    })
    .parse(input);
  if (action === "stop") {
    bill.next = undefined;
    return "stopped monthly " + bill.title;
  }
  if (action === "start") {
    check(!bill.next, "Already recurring");
    bill.next = nextMonth(bill.last || bill.date, Number(bill.date.slice(-2)));
    return "scheduled monthly " + bill.title;
  }
  check(
    bill.next === due && bill.next && bill.next <= today(),
    "No month due",
    409,
  );
  const { title, category, payer, total, mode, ids, weights } = bill;
  expense(flat, { id: bill.creator || user.id }, "POST", {
    title,
    category,
    payer,
    total,
    mode,
    ids,
    weights,
    date: bill.next,
  });
  bill.last = bill.next;
  bill.next = nextMonth(bill.last, Number(bill.date.slice(-2)));
  return "posted " + title + " for " + bill.last;
}
