import { useState } from "react";
import "@m3e/web/expansion-panel";
import {
  Action,
  Button,
  Field,
  Icon,
} from "../../design-system/components/Button.jsx";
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
    for (const { id, amount } of allocatePaise(extra, entries))
      shares.set(id, shares.get(id) + amount);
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

export function Itemizer({ members, onApply, amount }) {
  const allIds = members.map((m) => m.uid);
  const [items, setItems] = useState([
    { id: 1, name: "", cost: "", who: allIds },
  ]);
  const [taxStr, setTaxStr] = useState("5");
  const [tipStr, setTipStr] = useState("0");

  const { result, error } = receiptPreview(items, taxStr, tipStr, allIds);
  const activeBreakdown = members.filter((m) => result?.perMember[m.uid] > 0);

  function addRow() {
    setItems((prev) => [
      ...prev,
      { id: Date.now() + prev.length, name: "", cost: "", who: allIds },
    ]);
  }

  function resetAll() {
    setItems([{ id: Date.now(), name: "", cost: "", who: allIds }]);
    setTaxStr("5");
    setTipStr("0");
  }

  function splitEvenly(rowId) {
    setItems((prev) =>
      prev.map((it) => (it.id === rowId ? { ...it, who: allIds } : it)),
    );
  }

  function splitAllEvenly() {
    setItems((prev) => prev.map((it) => ({ ...it, who: allIds })));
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
        <div className="itemizer-head">
          <small>
            GST and tip split proportionally to the exact paisa
          </small>
          <div className="action-row">
            <Button type="button" variant="text" onClick={splitAllEvenly}>
              Split evenly
            </Button>
            <Button type="button" variant="text" onClick={resetAll}>
              Reset
            </Button>
          </div>
        </div>
        <div className="ledger-list">
          {items.map((it, idx) => (
            <div className="ledger-row-stack" key={it.id}>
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
              <div className="meta-row">
                <div className="chip-rail">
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
                {it.who.length < members.length && (
                  <Button
                    type="button"
                    variant="text"
                    onClick={() => splitEvenly(it.id)}
                  >
                    Everyone
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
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
        {error ? <small role="status">{error}</small> : <div className="split-preview" role="status">
          <div className="line">
            <span className="num">
              Total {amount(result.grandTotal)}
            </span>
          </div>
          <small className="num">
            Items {amount(result.subtotal)} · GST {amount(result.taxPaise)} · Tip{" "}
            {amount(result.tipPaise)}
          </small>
          {activeBreakdown.length > 0 && (
            <div className="itemizer-breakdown">
              {activeBreakdown.map((m) => (
                <div className="line" key={m.uid}>
                  <span>{m.name}</span>
                  <span className="num">{amount(result.perMember[m.uid])}</span>
                </div>
              ))}
            </div>
          )}
        </div>}
        <div className="action-row">
          <Button type="button" variant="outlined" icon="add" onClick={addRow}>
            Add item
          </Button>
          <Button
            type="button"
            icon="check"
            disabled={!result}
            onClick={() => onApply(result)}
          >
            Apply to exact split
          </Button>
        </div>
      </div>
    </m3e-expansion-panel>
  );
}
