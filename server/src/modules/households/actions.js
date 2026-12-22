import { report } from "../expenses/reports.js";
import { extra } from "../expenses/extras.js";
import { chore } from "../chores/service.js";
import { admin } from "./service.js";
import { expense } from "../expenses/service.js";
import { settle } from "../settlements/service.js";
import { decodeProof } from "../settlements/proof.js";
import { SettlementProof } from "../settlements/proof-model.js";
import { ledger } from "../../../../shared/ledger.js";
import { check } from "../../middleware/errors.js";
import { z } from "zod";
function appendActivity(flat, user, event) {
  flat.activity.unshift(
    user.name +
      " " +
      event +
      " · " +
      new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
  );
  if (flat.activity.length > 500) flat.activity = flat.activity.slice(0, 500);
}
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
  if (kind === "notes") {
    flat.notes = flat.notes || [];
    if (method === "POST") {
      const { text, pinned = false } = z
        .strictObject({
          text: z.string().trim().min(1).max(240),
          pinned: z.boolean().optional(),
        })
        .parse(input);
      check(flat.notes.length < 50, "Pinboard limit reached (50 notes)");
      flat.notes.unshift({
        text,
        author: user.name,
        uid: user.id,
        pinned: Boolean(pinned),
        at: new Date().toISOString(),
      });
      event = "posted a house note";
    } else {
      const note = flat.notes.id(id);
      check(note, "Note not found", 404);
      if (method === "DELETE") {
        check(owner || note.uid === user.id, "Author or admin only", 403);
        note.deleteOne();
        event = "removed a house note";
      } else {
        const { pinned } = z
          .strictObject({ pinned: z.boolean() })
          .parse(input);
        note.pinned = pinned;
        event = pinned ? "pinned a house note" : "unpinned a house note";
      }
    }
  }
  if (kind === "expenses")
    event = expense(flat, user, method, input, id, owner);
  if (kind === "payments") {
    let proofDoc = null;
    let body = input;
    if (method === "POST" && !id && input && typeof input === "object" && "proof" in input) {
      const { proof, ...rest } = input;
      if (proof) proofDoc = decodeProof(proof);
      body = rest;
    }
    event = settle(flat, user, body, id, method, Boolean(proofDoc));
    const createdPaymentId =
      method === "POST" && !id ? flat.payments[0]?._id?.toString() : null;
    check(event, "Unknown action");
    if (method === "POST" && !id) {
      check(
        flat.expenses.length + flat.payments.length + flat.chores.length < 2000,
        "Household record limit reached",
      );
    }
    appendActivity(flat, user, event);
    await flat.save();
    if (proofDoc && createdPaymentId) {
      try {
        await SettlementProof.findOneAndUpdate(
          { householdId: flat._id.toString(), paymentId: createdPaymentId },
          {
            householdId: flat._id.toString(),
            paymentId: createdPaymentId,
            uploadedBy: user.id,
            ...proofDoc,
            createdAt: new Date(),
          },
          { upsert: true, new: true },
        );
      } catch (err) {
        const saved = flat.payments.id(createdPaymentId);
        if (saved) {
          saved.hasProof = false;
          await flat.save();
        }
        throw err;
      }
    }
    if (method === "DELETE" && id) {
      await SettlementProof.deleteOne({
        householdId: flat._id.toString(),
        paymentId: id,
      });
    }
    return { ok: true };
  }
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
  appendActivity(flat, user, event);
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
    notes: [...(flat.notes || [])].sort(
      (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
    ),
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
