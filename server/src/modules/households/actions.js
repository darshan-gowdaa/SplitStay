import { report } from "../expenses/reports.js";
import { extra } from "../expenses/extras.js";
import { chore } from "../chores/service.js";
import { admin } from "./service.js";
import { expense } from "../expenses/service.js";
import { settle } from "../settlements/service.js";
import { ledger } from "../../../../shared/ledger.js";
import { check } from "../../middleware/errors.js";
import { z } from "zod";
export async function change(flat, user, method, kind, id, input) {
  if (id)
    z.string()
      .regex(/^[a-f0-9]{24}$/)
      .parse(id);
  const owner = admin(flat, user.id);
  let event;
  if (["shopping", "discussion", "monthly"].includes(kind))
    event = extra(flat, user, kind, id, input, owner, method);
  if (kind === "chores") event = chore(flat, user, input, id, owner, method);
  if (kind === "expenses")
    event = expense(flat, user, method, input, id, owner);
  if (kind === "payments") event = settle(flat, user, input, id, method);
  if (kind === "members") {
    if (method === "PATCH") {
      check(id === user.id, "You can only update your own UPI ID", 403);
      const { upiId } = z
        .strictObject({
          upiId: z
            .string()
            .trim()
            .max(120)
            .refine(
              (v) => v === "" || /^[a-zA-Z0-9._-]{2,80}@[a-zA-Z]{2,32}$/.test(v),
              "Enter a valid UPI ID (e.g. name@bank)",
            ),
        })
        .parse(input);
      const target = flat.members.find((m) => m.uid === user.id);
      check(target, "Member unavailable", 404);
      target.upiId = upiId || undefined;
      event = upiId ? "updated UPI ID" : "removed UPI ID";
    } else {
      check(owner, "Admin only", 403);
      check(id !== user.id, "You cannot remove yourself", 400);
      check(
        flat.members.some((m) => m.uid === id),
        "Member unavailable",
        404,
      );
      check(
        ledger(flat).balances[id] === 0 &&
          !flat.payments.some(
            (p) => p.status === "pending" && [p.receiver, p.payer].includes(id),
          ),
        "Clear outstanding payments first",
      );
      check(
        !flat.chores.some((c) => !c.done && c.uid === id),
        "Complete assigned chores first",
      );
      flat.members = flat.members.filter((m) => m.uid !== id);
      flat.invite = undefined;
      flat.expires = undefined;
      for (const bill of flat.expenses) {
        if (bill.next && (bill.payer === id || bill.ids.includes(id)))
          bill.next = undefined;
      }
      event = "removed member";
    }
  }
  check(event, "Unknown action");
  const createsRecord =
    (kind === "expenses" && method === "POST") ||
    (kind === "payments" && method === "POST") ||
    (kind === "chores" && method === "POST") ||
    (kind === "shopping" && method === "PATCH") ||
    (kind === "monthly" && input?.action === "generate");
  if (createsRecord) {
    check(
      flat.expenses.length + flat.payments.length + flat.chores.length < 2000,
      "Household record limit reached",
    );
  }
  flat.activity.unshift(
    user.name +
      " " +
      event +
      " · " +
      new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
  );
  if (flat.activity.length > 500) flat.activity = flat.activity.slice(0, 500);
  await flat.save();
  return { ok: true };
}
export function summary(flat, query) {
  const { page } = z
    .strictObject({ page: z.coerce.number().int().min(0).max(1000).default(0) })
    .parse(query);
  const { members, name, expenses, payments, activity } = flat;
  const slice = (items) => items.slice(page * 20, page * 20 + 20);
  return {
    report: report(flat),
    hasInvite: Boolean(flat.invite && flat.expires && flat.expires > new Date()),
    inviteExpires:
      flat.invite && flat.expires && flat.expires > new Date()
        ? flat.expires.toISOString()
        : null,
    pendingPairs: payments
      .filter((p) => p.status === "pending")
      .map((p) => p.payer + "/" + p.receiver),
    shopping: flat.shopping,
    chores: slice(flat.chores),
    members,
    name,
    ...ledger(flat),
    expenses: slice(expenses),
    payments: slice(payments),
    activity: slice(activity),
    more: [flat.chores, expenses, payments, activity].some(
      (a) => a.length > (page + 1) * 20,
    ),
  };
}
