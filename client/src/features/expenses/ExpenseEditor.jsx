import { useState } from "react";
import { Button, Field, Icon } from "../../design-system/components/Button.jsx";
import { M3eSegmentedChoices, M3eSelect } from "../../design-system/components/Controls.jsx";
import { EXPENSE_CATEGORIES, today, tryPaise } from "../../lib/format.js";
import { allocatePaise } from "../../../../shared/money.js";
import { Itemizer } from "./Itemizer.jsx";
import {
  QUICK_TEMPLATES,
  buildExpensePayload,
  computeSplitSummary,
} from "./expense-payload.js";

export function ExpenseEditor({ item = {}, flat, user, save, cancel, busy, amount, calm, savingExpense }) {
  const [title, setTitle] = useState(item.title || "");
  const [note, setNote] = useState(item.note || "");
  const [date, setDate] = useState(item.date || today());
  const [category, setCategory] = useState(
    EXPENSE_CATEGORIES.includes(item.category) ? item.category : "Groceries",
  );
  const [payer, setPayer] = useState(item.payer || user.id);
  const [mode, setMode] = useState(item.mode || "equal");
  const [totalStr, setTotalStr] = useState(item.total ? String(item.total / 100) : "");
  const [checked, setChecked] = useState(() =>
    Object.fromEntries(flat.members.map((m) => [m.uid, !item.ids || item.ids.includes(m.uid)])),
  );
  const [weightsMap, setWeightsMap] = useState(() =>
    Object.fromEntries(
      flat.members.map((m) => {
        const idx = item.ids?.indexOf(m.uid) ?? -1;
        const w = idx >= 0 && item.mode === mode ? item.weights?.[idx] : null;
        return [m.uid, w != null ? String(mode === "shares" ? w : w / 100) : ""];
      }),
    ),
  );
  const [formError, setFormError] = useState("");
  const parsedTotal = tryPaise(totalStr);
  const activeMembers = flat.members.filter((m) =>
    mode === "equal" ? checked[m.uid] : weightsMap[m.uid]?.trim() !== "",
  );
  const equalParts =
    mode === "equal" && parsedTotal > 0 && activeMembers.length
      ? allocatePaise(parsedTotal, activeMembers.map(({ uid }) => ({ id: uid, weight: 1 })))
      : [];
  const { assignedSum, remaining } = computeSplitSummary(mode, parsedTotal, activeMembers, weightsMap);

  function submit(e) {
    e.preventDefault();
    setFormError("");
    try {
      const payload = buildExpensePayload({
        members: flat.members, checked, weightsMap, mode, title, note, category, date, payer, totalStr,
      });
      save("expenses", payload, item._id, cancel);
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <form onSubmit={submit} className="editor-form">
      <h2>{item._id ? "Edit expense" : "Add expense"}</h2>
      {formError && <div role="alert" className="inline-error">{formError}</div>}
      {!item._id && (
        <div className="setting-group">
          <small>Quick presets</small>
          <div className="chip-rail">
            {QUICK_TEMPLATES.map(([t, c]) => (
              <m3e-filter-chip key={t} selected={title === t && category === c} onClick={() => { setTitle(t); setCategory(c); }}>
                {t}
              </m3e-filter-chip>
            ))}
          </div>
        </div>
      )}
      <Field>Description<input required name="title" maxLength="80" placeholder="e.g. Fresh groceries" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
      <Field>Amount (₹)<input name="total" required inputMode="decimal" placeholder="0.00" value={totalStr} onChange={(e) => setTotalStr(e.target.value)} /></Field>
      <div className="editor-grid-2">
        <M3eSelect label="Paid by" name="payer" value={payer} options={flat.members.map((m) => ({ value: m.uid, label: m.name }))} onChange={setPayer} />
        <M3eSelect label="Category" name="category" value={category} options={EXPENSE_CATEGORIES} onChange={setCategory} />
      </div>
      <m3e-expansion-panel className="itemizer-panel">
        <div slot="header"><Icon name="tune" /> More options (date, memo{!item._id ? ", itemize GST" : ""})</div>
        <div className="pad">
          <Field>Date<input name="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></Field>
          <Field>Note / memo (optional)<input name="note" maxLength="180" placeholder="e.g. Swiggy ₹120 coupon applied" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          {!item._id && (
            <Itemizer
              members={flat.members}
              amount={amount}
              calm={calm}
              onApply={(res) => {
                setMode("exact");
                setTotalStr(String(res.grandTotal / 100));
                setWeightsMap(Object.fromEntries(flat.members.map((m) => [m.uid, res.perMember[m.uid] > 0 ? String(res.perMember[m.uid] / 100) : ""])));
                setFormError("");
              }}
            />
          )}
        </div>
      </m3e-expansion-panel>
      <div className="setting-group">
        <h3>Split method</h3>
        <M3eSegmentedChoices
          label="Split method"
          value={mode}
          options={[["equal", "Equal"], ["exact", "Exact ₹"], ["percentage", "Percent %"], ["shares", "Shares"]]}
          onChange={(key) => { setMode(key); setFormError(""); }}
        />
      </div>
      {parsedTotal > 0 && (
        <div className="split-preview">
          {mode === "equal" && <span className="num">{activeMembers.length > 0 ? (activeMembers.length === 1 ? "1 person" : activeMembers.length + " people") : "Select at least one person"}</span>}
          {mode === "exact" && remaining !== null && <span className={"num " + (remaining === 0 ? "done" : "late")}>{remaining === 0 ? "Matches bill total" : remaining > 0 ? amount(remaining) + " left to assign" : amount(Math.abs(remaining)) + " over bill total"}</span>}
          {mode === "percentage" && remaining !== null && <span className={"num " + (remaining === 0 ? "done" : "late")}>{remaining === 0 ? "Adds up to 100%" : (remaining / 100).toFixed(2) + "% remaining"}</span>}
          {mode === "shares" && <span className="num">{assignedSum > 0 ? assignedSum + " total shares" : "Enter whole shares per person"}</span>}
        </div>
      )}
      {mode === "equal" && (
        <div className="action-row">
          <Button type="button" variant="text" onClick={() => setChecked(Object.fromEntries(flat.members.map((m) => [m.uid, true])))}>Select all</Button>
          <Button type="button" variant="text" onClick={() => setChecked(Object.fromEntries(flat.members.map((m) => [m.uid, m.uid === user.id])))}>Just me</Button>
        </div>
      )}
      <div className="ledger-list">
        {flat.members.map(({ uid, name }) => (
          <label className="ledger-row" key={uid + mode}>
            <span>
              {name}
              {checked[uid] && equalParts.length > 0 && <small className="num">{amount(equalParts.find((part) => part.id === uid).amount)}</small>}
            </span>
            {mode === "equal" ? (
              <m3e-checkbox aria-label={"Include " + name} checked={Boolean(checked[uid])} onChange={(e) => setChecked((prev) => ({ ...prev, [uid]: e.target.checked }))} />
            ) : (
              <input className="weight-input num" inputMode="decimal" aria-label={name + " " + mode + " value"} placeholder={mode === "shares" ? "Shares" : "0"} value={weightsMap[uid] || ""} onChange={(e) => setWeightsMap((prev) => ({ ...prev, [uid]: e.target.value }))} />
            )}
          </label>
        ))}
      </div>
      <div className="action-row">
        <Button loading={savingExpense} disabled={busy && !savingExpense}>Save expense</Button>
        <Button type="button" variant="outlined" onClick={cancel}>Cancel</Button>
      </div>
    </form>
  );
}
