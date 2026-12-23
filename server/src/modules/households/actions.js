import { z } from "zod";
import { report } from "../expenses/reports.js";
import { extra } from "../expenses/extras.js";
import { chore } from "../chores/service.js";
import { admin } from "./service.js";
import { expense } from "../expenses/service.js";
import { isPaymentParticipant, settle } from "../settlements/service.js";
import { decodeProof } from "../settlements/proof.js";
import { SettlementProof } from "../settlements/proof-model.js";
import { ledger } from "../../../../shared/ledger.js";
import { check } from "../../middleware/errors.js";
import { applyMember, applyNote } from "./members-notes.js";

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
  if (id) z.string().regex(/^[a-f0-9]{24}$/).parse(id);
  const owner = admin(flat, user.id);
  let event;
  if (["shopping", "discussion", "monthly"].includes(kind)) {
    event = extra(flat, user, kind, id, input, owner, method);
  }
  if (kind === "chores") event = chore(flat, user, input, id, owner, method);
  if (kind === "notes") event = applyNote(flat, user, method, id, input, owner);
  if (kind === "expenses") event = expense(flat, user, method, input, id, owner);
  if (kind === "payments") {
    let proofDoc = null;
    let body = input;
    if (method === "POST" && !id && input && typeof input === "object" && "proof" in input) {
      const { proof, ...rest } = input;
      if (proof) proofDoc = decodeProof(proof);
      body = rest;
    }
    event = settle(flat, user, body, id, method, Boolean(proofDoc));
    const createdPaymentId = method === "POST" && !id ? flat.payments[0]?._id?.toString() : null;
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
          { householdId: flat._id.toString(), paymentId: createdPaymentId, uploadedBy: user.id, ...proofDoc, createdAt: new Date() },
          { upsert: true, returnDocument: "after" },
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
      try {
        await SettlementProof.deleteOne({ householdId: flat._id.toString(), paymentId: id });
      } catch (err) {
        console.warn("Failed to delete settlement proof:", err?.message || err);
      }
    }
    return { ok: true };
  }
  if (kind === "members") event = applyMember(flat, user, method, id, input, owner);
  check(event, "Unknown action");
  const createsRecord =
    (kind === "expenses" && method === "POST") ||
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

export function summary(flat, query, uid) {
  const { page, review } = z
    .strictObject({
      page: z.coerce.number().int().min(0).max(1000).default(0),
      review: z.string().regex(/^[a-f0-9]{24}$/).optional(),
    })
    .parse(query);
  const { members, name, expenses, payments, activity } = flat;
  const slice = (items) => items.slice(page * 20, page * 20 + 20);
  const hasInvite = Boolean(flat.invite && flat.expires && flat.expires > new Date());
  const reviewPayment = payments.find(
    (payment) => payment.receiver === uid && payment.status === "pending" &&
      (!review || String(payment._id) === review),
  );
  return {
    report: report(flat, uid),
    expenseCount: expenses.length,
    hasInvite,
    inviteExpires: hasInvite ? flat.expires.toISOString() : null,
    pendingPairs: payments.filter((p) => p.status === "pending").map((p) => p.payer + "/" + p.receiver),
    shopping: flat.shopping,
    notes: [...(flat.notes || [])].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned))),
    chores: slice(flat.chores),
    members,
    name,
    ...ledger(flat),
    expenses: slice(expenses),
    payments: slice(payments).map((payment) => {
      if (isPaymentParticipant(payment, uid)) return payment;
      const { _id, payer, receiver, total, status, at } = payment;
      return { _id, payer, receiver, total, status, at };
    }),
    reviewPayment: reviewPayment ?? null,
    activity: slice(activity),
    more: [flat.chores, expenses, payments, activity].some((a) => a.length > (page + 1) * 20),
  };
}
