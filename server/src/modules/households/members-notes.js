import { z } from "zod";
import { upiIdSchema } from "../auth/service.js";
import { ledger } from "../../../../shared/ledger.js";
import { check } from "../../middleware/errors.js";
import { canActOnRecord, requirePermission } from "./rbac.js";

export function applyNote(flat, user, method, id, input, _owner) {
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
    return "posted a house note";
  }
  const note = flat.notes.id(id);
  check(note, "Note not found", 404);
  if (method === "DELETE") {
    check(canActOnRecord(flat, user.id, note.uid, "NOTE_DELETE_ANY"), "Author or admin only", 403);
    note.deleteOne();
    return "removed a house note";
  }
  const { pinned } = z.strictObject({ pinned: z.boolean() }).parse(input);
  note.pinned = pinned;
  return pinned ? "pinned a house note" : "unpinned a house note";
}

export function applyMember(flat, user, method, id, input, _owner) {
  if (method === "PATCH") {
    check(id === user.id, "You can only update your own UPI ID", 403);
    const { upiId } = z.strictObject({ upiId: upiIdSchema }).parse(input);
    const target = flat.members.find((m) => m.uid === user.id);
    check(target, "Member unavailable", 404);
    target.upiId = upiId || undefined;
    return upiId ? "updated UPI ID" : "removed UPI ID";
  }
  requirePermission(flat, user.id, "MEMBER_REMOVE");
  check(id !== user.id, "You cannot remove yourself", 400);
  check(flat.members.some((m) => m.uid === id), "Member unavailable", 404);
  check(
    ledger(flat).balances[id] === 0 &&
      !flat.payments.some((p) => p.status === "pending" && [p.receiver, p.payer].includes(id)),
    "Clear outstanding payments first",
  );
  check(!flat.chores.some((c) => !c.done && c.uid === id), "Complete assigned chores first");
  flat.members = flat.members.filter((m) => m.uid !== id);
  flat.invite = undefined;
  flat.expires = undefined;
  for (const bill of flat.expenses) {
    if (bill.next && (bill.payer === id || bill.ids.includes(id))) bill.next = undefined;
  }
  return "removed member";
}
