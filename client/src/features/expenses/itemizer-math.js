import { tryPaise } from "../../lib/format.js";
import { allocatePaise } from "../../../../shared/money.js";

/**
 * Pure integer-paise itemized bill + GST/tax% + flat tip splitter.
 * Distributes tax and tip proportionally by each member's subtotal using
 * largest-remainder rounding so shares always sum exactly to the grand total.
 */
export function itemizeSplit(items, taxPct = 0, tipPaise = 0, memberIds = []) {
  const shares = new Map(memberIds.map((id) => [id, 0]));
  let subtotal = 0;

  for (const item of items) {
    const cost = Number(item.costPaise) || 0;
    const who = (item.who || []).filter((id) => shares.has(id));
    if (cost <= 0 || !who.length) continue;
    subtotal += cost;
    const parts = allocatePaise(cost, who.map((id) => ({ id, weight: 1 })));
    for (const { id, amount } of parts) shares.set(id, shares.get(id) + amount);
  }

  // Basis points preserve half-paisa ties, e.g. 1.14% of ₹25 is 28.5 paise.
  const basisPoints = tryPaise(taxPct) ?? 0;
  const taxPaise = Math.floor((subtotal * basisPoints + 5000) / 10000);
  const extra = taxPaise + Math.max(0, Math.round(Number(tipPaise) || 0));
  const grandTotal = subtotal + extra;

  if (subtotal > 0 && extra > 0) {
    const entries = Array.from(shares, ([id, weight]) => ({ id, weight }));
    for (const { id, amount } of allocatePaise(extra, entries)) {
      shares.set(id, shares.get(id) + amount);
    }
  }

  return {
    subtotal,
    taxPaise,
    tipPaise: Math.max(0, Math.round(Number(tipPaise) || 0)),
    grandTotal,
    perMember: Object.fromEntries(shares),
  };
}

/** Don't let a partially entered receipt appear balanced. */
export function receiptPreview(items, tax, tip, ids) {
  const parsed = [];
  const max = 10000000000;
  let subtotal = 0;
  for (const [i, item] of items.entries()) {
    const costPaise = tryPaise(item.cost);
    if (!costPaise) return { error: "Enter a positive price for item " + (i + 1) + "." };
    if (!item.who.length) return { error: "Choose who shared item " + (i + 1) + "." };
    subtotal += costPaise;
    if (subtotal > max) return { error: "Receipt exceeds ₹10,00,00,000." };
    parsed.push({ costPaise, who: item.who });
  }
  const pct = tryPaise(tax || "0");
  const tipPaise = tryPaise(tip || "0");
  if (pct === null || pct > 10000) return { error: "Enter GST from 0 to 100% with up to two decimals." };
  if (tipPaise === null) return { error: "Enter a valid tip with up to two decimals." };
  const result = itemizeSplit(parsed, tax, tipPaise, ids);
  if (result.grandTotal > max) return { error: "Receipt exceeds ₹10,00,00,000." };
  return { result };
}
