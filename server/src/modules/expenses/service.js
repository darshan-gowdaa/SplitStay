import { z } from "zod";
import { split } from "../../../../shared/ledger.js";
import { check } from "../../middleware/errors.js";
export const money = z.int().positive().max(10000000000);
const label = z.string().trim().min(1).max(80);
const schema = z.strictObject({
  title: label,
  note: z.string().trim().max(180).optional(),
  category: label,
  date: z.iso.date(),
  payer: label,
  total: money,
  mode: z.enum(["equal", "exact", "percentage", "shares"]),
  weights: z.array(z.int().min(0).max(10000000000)).max(30),
  ids: z.array(label).min(1).max(30),
});
export function expense(flat, user, action, input, id, isAdmin) {
  const old = id ? flat.expenses.id(id) : null;
  if (id) {
    check(
      old && (old.creator === user.id || isAdmin),
      "Creator or admin only",
      403,
    );
    check(
      old.ids.every((uid) => flat.members.some((m) => m.uid === uid)) &&
        flat.members.some((m) => m.uid === old.payer),
      "Past member involved",
    );
    if (action === "DELETE") {
      old.deleteOne();
      return "deleted " + old.title;
    }
  }
  const data = schema.parse(input);
  const { ids, weights, payer, total, mode } = data;
  check(
    new Set(ids).size === ids.length &&
      ids.length === weights.length &&
      [...ids, payer].every((uid) => flat.members.some((m) => m.uid === uid)),
    "Choose current members",
  );
  const normalizedWeights = mode === "equal" ? ids.map(() => 1) : weights;
  data.weights = normalizedWeights;
  try {
    data.parts = split(
      total,
      mode,
      ids.map((uid, i) => ({
        id: uid,
        weight: normalizedWeights[i],
      })),
    );
  } catch {
    check(false, "Check split totals and weights");
  }
  if (old) old.set(data);
  else flat.expenses.unshift({ ...data, creator: user.id });
  return (old ? "edited " : "added ") + data.title;
}
