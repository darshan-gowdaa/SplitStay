import { allocatePaise } from "./money.js";
export function split(total, mode, parts) {
  const sum = parts.reduce((n, p) => n + BigInt(p.weight), 0n);
  if (
    (mode === "exact" && sum !== BigInt(total)) ||
    (mode === "percentage" && sum !== 10000n) ||
    sum === 0n
  )
    throw Error("Check split totals and weights");
  return allocatePaise(total, parts);
}
/** Positive means owed money. Each transfer clears at least one remaining balance. */
export function ledger({ members, expenses, payments }) {
  const balances = Object.fromEntries(members.map((m) => [m.uid, 0]));
  for (const expense of expenses) {
    balances[expense.payer] = (balances[expense.payer] ?? 0) + expense.total;
    for (const { id, amount } of expense.parts)
      balances[id] = (balances[id] ?? 0) - amount;
  }
  for (const p of payments)
    if (p.status === "confirmed") {
      balances[p.payer] = (balances[p.payer] ?? 0) + p.total;
      balances[p.receiver] = (balances[p.receiver] ?? 0) - p.total;
    }
  const sorted = Object.entries(balances).sort((a, b) =>
    a[1] !== b[1] ? a[1] - b[1] : a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0,
  );
  const transfers = [];
  let i = 0,
    j = sorted.length - 1;
  while (i < j && sorted[i][1] < 0 && sorted[j][1] > 0) {
    const total = Math.min(-sorted[i][1], sorted[j][1]);
    transfers.push({ payer: sorted[i][0], receiver: sorted[j][0], total });
    if (!(sorted[i][1] += total)) i++;
    if (!(sorted[j][1] -= total)) j--;
  }
  return { balances, transfers };
}
