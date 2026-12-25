import { useEffect, useRef, useState } from "react";
import { Reorder, useDragControls } from "motion/react";
import "@m3e/web/expansion-panel";
import { Action, Button, Field, Icon } from "../../design-system/components/Button.jsx";
import { useFeedback } from "../../design-system/components/Feedback.jsx";
import { itemizeSplit, receiptPreview } from "./itemizer-math.js";

export { itemizeSplit, receiptPreview };

function ReceiptRow({ id, index, count, calm, onMove, onRemove, children }) {
  const controls = useDragControls();
  const [dragging, setDragging] = useState(false);
  return (
    <Reorder.Item
      as="div" value={id} role="listitem" tabIndex={-1}
      className="ledger-row-stack receipt-row"
      data-dragging={dragging}
      layout="position" dragListener={false} dragControls={controls} dragMomentum={false}
      onDragStart={() => setDragging(true)} onDragEnd={() => setDragging(false)}
      transition={calm ? { duration: 0 } : undefined}
      dragTransition={calm ? { bounceStiffness: 10000, bounceDamping: 500 } : { bounceStiffness: 460, bounceDamping: 34 }}
      whileDrag={calm ? undefined : { scale: 1.015 }}
    >
      {count > 1 && (
        <div className="receipt-row-actions">
          <span className="receipt-grip" aria-hidden="true" onPointerDown={(event) => controls.start(event)}>
            <Icon name="drag_indicator" />
          </span>
          <Action type="button" icon="arrow_upward" label={"Move item " + (index + 1) + " up"} disabled={index === 0} onClick={() => onMove(-1)} />
          <Action type="button" icon="arrow_downward" label={"Move item " + (index + 1) + " down"} disabled={index === count - 1} onClick={() => onMove(1)} />
          <Action type="button" icon="delete" label={"Remove item " + (index + 1)} onClick={onRemove} />
        </div>
      )}
      {children}
    </Reorder.Item>
  );
}

export function Itemizer({ members, onApply, amount, calm }) {
  const allIds = members.map((m) => m.uid);
  const [items, setItems] = useState([{ id: 1, name: "", cost: "", who: allIds }]);
  const [taxStr, setTaxStr] = useState("5");
  const [tipStr, setTipStr] = useState("0");
  const nextId = useRef(2);
  const dismissUndo = useRef(null);
  const notify = useFeedback();
  useEffect(() => () => dismissUndo.current?.(), []);

  const { result, error } = receiptPreview(items, taxStr, tipStr, allIds);
  const activeBreakdown = members.filter((m) => result?.perMember[m.uid] > 0);

  function addRow() {
    const id = nextId.current++;
    setItems((prev) => [...prev, { id, name: "", cost: "", who: allIds }]);
  }

  function resetAll() {
    dismissUndo.current?.();
    setItems([{ id: nextId.current++, name: "", cost: "", who: allIds }]);
    setTaxStr("5");
    setTipStr("0");
  }

  function removeRow(item, index) {
    setItems((prev) => prev.filter((row) => row.id !== item.id));
    dismissUndo.current = notify("Receipt item removed", "info", () => {
      setItems((prev) => prev.toSpliced(Math.min(index, prev.length), 0, item));
    });
  }

  function moveRow(id, offset) {
    setItems((prev) => {
      const from = prev.findIndex((item) => item.id === id);
      const to = from + offset;
      if (from < 0 || to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  }

  function reorderRows(ids) {
    setItems((prev) => {
      const rows = new Map(prev.map((item) => [item.id, item]));
      if (rows.size !== ids.length || ids.some((id) => !rows.has(id))) return prev;
      return ids.map((id) => rows.get(id));
    });
  }

  function toggleWho(rowId, uid) {
    setItems((prev) =>
      prev.map((it) =>
        it.id === rowId
          ? { ...it, who: it.who.includes(uid) ? it.who.filter((x) => x !== uid) : [...it.who, uid] }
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
          <small>GST and tip split proportionally to the exact paisa</small>
          <div className="action-row">
            <Button type="button" variant="text" onClick={() => setItems((prev) => prev.map((it) => ({ ...it, who: allIds })))}>
              Split evenly
            </Button>
            <Button type="button" variant="text" onClick={resetAll}>Reset</Button>
          </div>
        </div>
        <Reorder.Group as="div" role="list" aria-label="Receipt items" axis="y" values={items.map((item) => item.id)} onReorder={reorderRows} className="ledger-list">
          {items.map((it, idx) => (
            <ReceiptRow key={it.id} id={it.id} index={idx} count={items.length} calm={calm} onMove={(offset) => moveRow(it.id, offset)} onRemove={() => removeRow(it, idx)}>
              <div className="inline-form">
                <Field>
                  Item {idx + 1}
                  <input
                    placeholder="e.g. Paneer tikka"
                    value={it.name}
                    onChange={(e) => setItems((prev) => prev.map((r) => (r.id === it.id ? { ...r, name: e.target.value } : r)))}
                  />
                </Field>
                <Field>
                  ₹
                  <input
                    inputMode="decimal"
                    placeholder="0.00"
                    value={it.cost}
                    onChange={(e) => setItems((prev) => prev.map((r) => (r.id === it.id ? { ...r, cost: e.target.value } : r)))}
                  />
                </Field>
              </div>
              <div className="meta-row">
                <div className="chip-rail">
                  {members.map((m) => (
                    <m3e-filter-chip key={m.uid} selected={it.who.includes(m.uid)} onClick={() => toggleWho(it.id, m.uid)}>
                      {m.name}
                    </m3e-filter-chip>
                  ))}
                </div>
                {it.who.length < members.length && (
                  <Button type="button" variant="text" onClick={() => setItems((prev) => prev.map((r) => (r.id === it.id ? { ...r, who: allIds } : r)))}>
                    Everyone
                  </Button>
                )}
              </div>
            </ReceiptRow>
          ))}
        </Reorder.Group>
        <div className="inline-form">
          <Field>GST / tax (%)<input inputMode="decimal" value={taxStr} onChange={(e) => setTaxStr(e.target.value)} /></Field>
          <Field>Tip / delivery (₹)<input inputMode="decimal" value={tipStr} onChange={(e) => setTipStr(e.target.value)} /></Field>
        </div>
        {error ? (
          <small role="status">{error}</small>
        ) : (
          <div className="split-preview" role="status">
            <div className="line"><span className="num">Total {amount(result.grandTotal)}</span></div>
            <small className="num">Items {amount(result.subtotal)} · GST {amount(result.taxPaise)} · Tip {amount(result.tipPaise)}</small>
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
          </div>
        )}
        <div className="action-row">
          <Button type="button" variant="outlined" icon="add" onClick={addRow}>Add item</Button>
          <Button type="button" icon="check" disabled={!result} onClick={() => { dismissUndo.current?.(); onApply(result); }}>Apply to exact split</Button>
        </div>
      </div>
    </m3e-expansion-panel>
  );
}
