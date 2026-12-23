import { useState } from "react";
import "@m3e/web/expansion-panel";
import {
  Action,
  Button,
  Field,
  Icon,
} from "../../design-system/components/Button.jsx";
import { rupees, tryPaise } from "../../lib/format.js";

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
    const base = Math.floor(cost / who.length);
    const rem = cost - base * who.length;
    const sorted = [...who].sort();
    sorted.forEach((id, idx) => {
      shares.set(id, (shares.get(id) || 0) + base + (idx < rem ? 1 : 0));
    });
  }

  const cleanPct = Number.isFinite(Number(taxPct)) ? Math.max(0, Number(taxPct)) : 0;
  const taxPaise = Math.round((subtotal * cleanPct) / 100);
  const extra = taxPaise + Math.max(0, Math.round(Number(tipPaise) || 0));
  const grandTotal = subtotal + extra;

  if (subtotal > 0 && extra > 0) {
    const entries = [...shares.entries()].filter(([, v]) => v > 0);
    let distributed = 0;
    const remainders = entries.map(([id, sub]) => {
      const exact = (extra * sub) / subtotal;
      const floor = Math.floor(exact);
      distributed += floor;
      return { id, floor, rem: exact - floor };
    });
    let left = extra - distributed;
    remainders.sort((a, b) => b.rem - a.rem || a.id.localeCompare(b.id));
    for (const r of remainders) {
      const add = left > 0 ? 1 : 0;
      if (left > 0) left--;
      shares.set(r.id, (shares.get(r.id) || 0) + r.floor + add);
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

export function Itemizer({ members, onApply, amount }) {
  const allIds = members.map((m) => m.uid);
  const [items, setItems] = useState([
    { id: 1, name: "", cost: "", who: allIds },
  ]);
  const [taxStr, setTaxStr] = useState("5");
  const [tipStr, setTipStr] = useState("0");

  const parsedItems = items.map((it) => ({
    costPaise: tryPaise(it.cost) ?? 0,
    who: it.who,
  }));
  const tipPaise = tryPaise(tipStr) ?? 0;
  const result = itemizeSplit(parsedItems, Number(taxStr) || 0, tipPaise, allIds);

  function addRow() {
    setItems((prev) => [
      ...prev,
      { id: Date.now() + prev.length, name: "", cost: "", who: allIds },
    ]);
  }

  function toggleWho(rowId, uid) {
    setItems((prev) =>
      prev.map((it) =>
        it.id === rowId
          ? {
              ...it,
              who: it.who.includes(uid)
                ? it.who.filter((x) => x !== uid)
                : [...it.who, uid],
            }
          : it,
      ),
    );
  }

  return (
    <m3e-expansion-panel className="itemizer-panel">
      <div slot="header">
        <Icon name="receipt" /> Itemize receipt + GST & tip
      </div>
      <div className="pad">
        <small>
          Assign dishes or items to the people who shared them. GST and tip are
          split proportionally to the exact paisa.
        </small>
        {items.map((it, idx) => (
          <div className="itemizer-row" key={it.id}>
            <div className="inline-form">
              <Field>
                Item {idx + 1}
                <input
                  placeholder="e.g. Paneer tikka"
                  value={it.name}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((r) =>
                        r.id === it.id ? { ...r, name: e.target.value } : r,
                      ),
                    )
                  }
                />
              </Field>
              <Field>
                ₹
                <input
                  inputMode="decimal"
                  placeholder="0.00"
                  value={it.cost}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((r) =>
                        r.id === it.id ? { ...r, cost: e.target.value } : r,
                      ),
                    )
                  }
                />
              </Field>
              {items.length > 1 && (
                <Action
                  type="button"
                  icon="delete"
                  label={"Remove item " + (idx + 1)}
                  onClick={() =>
                    setItems((prev) => prev.filter((r) => r.id !== it.id))
                  }
                />
              )}
            </div>
            <div className="choices">
              {members.map((m) => (
                <m3e-filter-chip
                  key={m.uid}
                  selected={it.who.includes(m.uid)}
                  onClick={() => toggleWho(it.id, m.uid)}
                >
                  {m.name}
                </m3e-filter-chip>
              ))}
            </div>
          </div>
        ))}
        <div className="inline-form">
          <Field>
            GST / tax (%)
            <input
              inputMode="decimal"
              value={taxStr}
              onChange={(e) => setTaxStr(e.target.value)}
            />
          </Field>
          <Field>
            Tip / delivery (₹)
            <input
              inputMode="decimal"
              value={tipStr}
              onChange={(e) => setTipStr(e.target.value)}
            />
          </Field>
        </div>
        <div className="split-preview num">
          Total: {amount(result.grandTotal)} (items {rupees(result.subtotal)} +
          GST {rupees(result.taxPaise)} + tip {rupees(result.tipPaise)})
        </div>
        <div className="choices">
          <Button type="button" variant="outlined" icon="add" onClick={addRow}>
            Add item
          </Button>
          <Button
            type="button"
            icon="check"
            disabled={result.grandTotal <= 0}
            onClick={() => onApply(result)}
          >
            Apply to exact split
          </Button>
        </div>
      </div>
    </m3e-expansion-panel>
  );
}
