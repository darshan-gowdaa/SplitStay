import { paise, today, tryPaise } from "../../lib/format.js";

export const QUICK_TEMPLATES = [
  ["Milk", "Groceries"],
  ["Groceries", "Groceries"],
  ["Electricity", "Utilities"],
  ["Wi-Fi", "Internet"],
  ["Water cans", "Water"],
  ["Dinner", "Dining"],
  ["Cleaning", "Home"],
];

export function computeSplitSummary(mode, parsedTotal, activeMembers, weightsMap) {
  let assignedSum = 0;
  let validWeights = true;
  if (mode !== "equal") {
    for (const m of activeMembers) {
      const v = mode === "shares" ? Number(weightsMap[m.uid]) : tryPaise(weightsMap[m.uid]);
      if (mode === "shares" ? !Number.isInteger(v) || v < 0 : v === null) validWeights = false;
      else assignedSum += v;
    }
  }
  const target = mode === "exact" ? parsedTotal : mode === "percentage" ? 10000 : null;
  const remaining = target !== null && validWeights ? target - assignedSum : null;
  return { assignedSum, remaining };
}

export function buildExpensePayload({
  members,
  checked,
  weightsMap,
  mode,
  title,
  note,
  category,
  date,
  payer,
  totalStr,
}) {
  const totalPaise = paise(totalStr);
  if (totalPaise <= 0) throw new Error("Enter an amount above zero");
  const ids = [];
  const weights = [];
  for (const m of members) {
    if (mode === "equal") {
      if (checked[m.uid]) {
        ids.push(m.uid);
        weights.push(1);
      }
      continue;
    }
    const raw = weightsMap[m.uid]?.trim();
    if (!raw) continue;
    let w;
    try {
      w = mode === "shares" ? Number(raw) : paise(raw);
    } catch {
      throw new Error("Check split value for " + m.name);
    }
    if (!Number.isInteger(w) || w < 0) throw new Error("Invalid split value for " + m.name);
    if (w > 0) {
      ids.push(m.uid);
      weights.push(w);
    }
  }
  if (!ids.length) throw new Error("Select at least one participant");
  const sum = weights.reduce((a, b) => a + b, 0);
  if (mode === "exact" && sum !== totalPaise) throw new Error("Exact split amounts must add up to the bill total");
  if (mode === "percentage" && sum !== 10000) throw new Error("Percentages must add up to 100%");
  return { title, note: note.trim(), category, date: date || today(), payer, total: totalPaise, mode, ids, weights };
}
