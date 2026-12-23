import { z } from "zod";
import { split } from "../../../../shared/ledger.js";
import { check } from "../../middleware/errors.js";
export const money = z.int().positive().max(10000000000);
const label = z.string().trim().min(1).max(80);
const browseQuery = z.strictObject({
  q: z.string().trim().max(180).default(""),
  month: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .optional(),
  bill: z
    .string()
    .regex(/^[a-f0-9]{24}$/)
    .optional(),
  filter: z.enum(["all", "mine", "disputed", "monthly"]).default("all"),
  sort: z
    .enum(["newest", "oldest", "highest", "lowest", "title"])
    .default("newest"),
  page: z.coerce.number().int().min(0).max(1000).default(0),
});

/** Filter the whole membership-checked ledger before sorting and slicing it. */
export function browseExpenses(flat, uid, input) {
  const { q, month, bill, filter, sort, page } = browseQuery.parse(input);
  const needle = q.toLowerCase();
  const names = new Map(flat.members.map((m) => [m.uid, m.name]));
  const scoped = flat.expenses.filter(
    (e) =>
      (!bill || String(e._id) === bill) &&
      (!month || e.date.startsWith(month)) &&
      (!needle ||
        [
          e.title,
          e.category,
          e.note,
          names.get(e.payer) || "Former member",
        ].some((text) => text?.toLowerCase().includes(needle))),
  );
  const filters = {
    all: () => true,
    mine: (e) => e.payer === uid,
    disputed: (e) => e.disputed,
    monthly: (e) => e.next,
  };
  const counts = Object.fromEntries(
    Object.entries(filters).map(([key, match]) => [
      key,
      scoped.filter(match).length,
    ]),
  );
  const byIdAsc = (a, b) =>
    String(a._id ?? "").localeCompare(String(b._id ?? ""));
  const byIdDesc = (a, b) =>
    String(b._id ?? "").localeCompare(String(a._id ?? ""));
  const compare = {
    newest: (a, b) => b.date.localeCompare(a.date) || byIdDesc(a, b),
    oldest: (a, b) => a.date.localeCompare(b.date) || byIdAsc(a, b),
    highest: (a, b) => b.total - a.total || byIdDesc(a, b),
    lowest: (a, b) => a.total - b.total || byIdDesc(a, b),
    title: (a, b) => a.title.localeCompare(b.title, "en-IN") || byIdDesc(a, b),
  };
  const rows = scoped.filter(filters[filter]).sort(compare[sort]);
  const pages = Math.ceil(rows.length / 20);
  const index = Math.min(page, Math.max(0, pages - 1));
  return {
    rows: rows.slice(index * 20, (index + 1) * 20),
    total: rows.reduce((sum, e) => sum + e.total, 0),
    counts,
    pages,
    page: index,
  };
}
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
    check(old, "Expense not found", 404);
    check(old.creator === user.id || isAdmin, "Creator or admin only", 403);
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
