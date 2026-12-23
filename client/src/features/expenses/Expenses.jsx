import { useState } from "react";
import "@m3e/web/expansion-panel";
import {
  Action,
  Button,
  ConfirmDialog,
  Empty,
  Field,
  Icon,
  M3eSegmentedChoices,
  M3eSelect,
  StatusBadge,
} from "../../design-system/components/Button.jsx";
import {
  EXPENSE_CATEGORIES,
  categoryIcon,
  friendlyDate,
  paise,
  tryPaise,
  today,
} from "../../lib/format.js";
import { Itemizer } from "./Itemizer.jsx";

const SHOPPING_QUICK_ADD = [
  "Milk",
  "Bread",
  "Eggs",
  "Onions",
  "Tomatoes",
  "Atta",
  "Dal",
  "Oil",
  "Water can",
  "Dish soap",
  "Garbage bags",
  "Tissue",
];

const QUICK_TEMPLATES = [
  ["Milk", "Groceries"],
  ["Groceries", "Groceries"],
  ["Electricity", "Utilities"],
  ["Wi-Fi", "Internet"],
  ["Water cans", "Water"],
  ["Dinner", "Dining"],
  ["Cleaning", "Home"],
];

function Editor({ item = {}, flat, user, save, cancel, busy, amount }) {
  const [title, setTitle] = useState(item.title || "");
  const [note, setNote] = useState(item.note || "");
  const [category, setCategory] = useState(
    EXPENSE_CATEGORIES.includes(item.category) ? item.category : "Groceries",
  );
  const [payer, setPayer] = useState(item.payer || user.id);
  const [mode, setMode] = useState(item.mode || "equal");
  const [totalStr, setTotalStr] = useState(
    item.total ? String(item.total / 100) : "",
  );
  const [checked, setChecked] = useState(() =>
    Object.fromEntries(
      flat.members.map((m) => [
        m.uid,
        !item.ids || item.ids.includes(m.uid),
      ]),
    ),
  );
  const [weightsMap, setWeightsMap] = useState(() => {
    const out = {};
    for (const m of flat.members) {
      const idx = item.ids?.indexOf(m.uid) ?? -1;
      const w = idx >= 0 && item.mode === mode ? item.weights?.[idx] : null;
      out[m.uid] =
        w != null ? String(mode === "shares" ? w : w / 100) : "";
    }
    return out;
  });
  const [formError, setFormError] = useState("");
  const parsedTotal = tryPaise(totalStr);

  // Live allocation summary
  const activeMembers = flat.members.filter((m) =>
    mode === "equal" ? checked[m.uid] : weightsMap[m.uid]?.trim() !== "",
  );
  let assignedSum = 0;
  let validWeights = true;
  if (mode !== "equal") {
    for (const m of activeMembers) {
      if (mode === "shares") {
        const v = Number(weightsMap[m.uid]);
        if (!Number.isInteger(v) || v < 0) validWeights = false;
        else assignedSum += v;
      } else {
        const v = tryPaise(weightsMap[m.uid]);
        if (v === null) validWeights = false;
        else assignedSum += v;
      }
    }
  }
  const target =
    mode === "exact" ? parsedTotal : mode === "percentage" ? 10000 : null;
  const remaining = target !== null && validWeights ? target - assignedSum : null;

  function submit(e) {
    e.preventDefault();
    setFormError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    let totalPaise;
    try {
      totalPaise = paise(totalStr);
      if (totalPaise <= 0) throw new Error("Enter an amount above zero");
    } catch (err) {
      setFormError(err.message);
      return;
    }
    const ids = [];
    const weights = [];
    for (const m of flat.members) {
      if (mode === "equal") {
        if (checked[m.uid]) {
          ids.push(m.uid);
          weights.push(1);
        }
      } else {
        const raw = weightsMap[m.uid]?.trim();
        if (!raw) continue;
        try {
          const w = mode === "shares" ? Number(raw) : paise(raw);
          if (!Number.isInteger(w) || w < 0)
            throw new Error("Invalid split value for " + m.name);
          if (w > 0) {
            ids.push(m.uid);
            weights.push(w);
          }
        } catch {
          setFormError("Check split value for " + m.name);
          return;
        }
      }
    }
    if (!ids.length) {
      setFormError("Select at least one participant");
      return;
    }
    if (mode === "exact" && weights.reduce((a, b) => a + b, 0) !== totalPaise) {
      setFormError("Exact split amounts must add up to the bill total");
      return;
    }
    if (mode === "percentage" && weights.reduce((a, b) => a + b, 0) !== 10000) {
      setFormError("Percentages must add up to 100%");
      return;
    }
    save(
      "expenses",
      {
        title,
        ...(note.trim() ? { note: note.trim() } : {}),
        category,
        date: data.date,
        payer,
        total: totalPaise,
        mode,
        ids,
        weights,
      },
      item._id,
      cancel,
    );
  }
  return (
    <form onSubmit={submit} className="editor-form">
      <h2>{item._id ? "Edit expense" : "Add expense"}</h2>
      {formError && (
        <div role="alert" className="inline-error">
          {formError}
        </div>
      )}
      {!item._id && (
        <div className="setting-group">
          <small>Quick presets</small>
          <div className="choices">
            {QUICK_TEMPLATES.map(([t, c]) => (
              <m3e-filter-chip
                key={t}
                selected={title === t && category === c}
                onClick={() => {
                  setTitle(t);
                  setCategory(c);
                }}
              >
                {t}
              </m3e-filter-chip>
            ))}
          </div>
        </div>
      )}
      <Field>
        Description
        <input
          required
          name="title"
          maxLength="80"
          placeholder="e.g. Fresh groceries"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </Field>
      <Field>
        Amount (₹)
        <input
          name="total"
          required
          inputMode="decimal"
          placeholder="0.00"
          value={totalStr}
          onChange={(e) => setTotalStr(e.target.value)}
        />
      </Field>
      <div className="editor-grid-2">
        <M3eSelect
          label="Paid by"
          name="payer"
          value={payer}
          options={flat.members.map((m) => ({ value: m.uid, label: m.name }))}
          onChange={setPayer}
        />
        <M3eSelect
          label="Category"
          name="category"
          value={category}
          options={EXPENSE_CATEGORIES}
          onChange={setCategory}
        />
      </div>
      <m3e-expansion-panel className="itemizer-panel">
        <div slot="header">
          <Icon name="tune" /> More options (date, memo{!item._id ? ", itemize GST" : ""})
        </div>
        <div className="pad">
          <Field>
            Date
            <input
              name="date"
              type="date"
              required
              defaultValue={item.date || today()}
            />
          </Field>
          <Field>
            Note / memo (optional)
            <input
              name="note"
              maxLength="180"
              placeholder="e.g. Swiggy ₹120 coupon applied"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>
          {!item._id && (
            <Itemizer
              members={flat.members}
              amount={amount}
              onApply={(res) => {
                setMode("exact");
                setTotalStr(String(res.grandTotal / 100));
                setWeightsMap(
                  Object.fromEntries(
                    flat.members.map((m) => [
                      m.uid,
                      res.perMember[m.uid] > 0
                        ? String(res.perMember[m.uid] / 100)
                        : "",
                    ]),
                  ),
                );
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
          options={[
            ["equal", "Equal"],
            ["exact", "Exact ₹"],
            ["percentage", "Percent %"],
            ["shares", "Shares"],
          ]}
          onChange={(key) => {
            setMode(key);
            setFormError("");
          }}
        />
      </div>
      {parsedTotal > 0 && (
        <div className="split-preview">
          {mode === "equal" && (
            <span className="num">
              {activeMembers.length > 0
                ? activeMembers.length +
                  " people · ~" +
                  amount(Math.floor(parsedTotal / activeMembers.length)) +
                  " each"
                : "Select at least one person"}
            </span>
          )}
          {mode === "exact" && remaining !== null && (
            <span className={"num " + (remaining === 0 ? "done" : "late")}>
              {remaining === 0
                ? "Matches bill total"
                : remaining > 0
                  ? amount(remaining) + " left to assign"
                  : amount(Math.abs(remaining)) + " over bill total"}
            </span>
          )}
          {mode === "percentage" && remaining !== null && (
            <span className={"num " + (remaining === 0 ? "done" : "late")}>
              {remaining === 0
                ? "Adds up to 100%"
                : (remaining / 100).toFixed(2) + "% remaining"}
            </span>
          )}
          {mode === "shares" && (
            <span className="num">
              {assignedSum > 0
                ? assignedSum + " total shares"
                : "Enter whole shares per person"}
            </span>
          )}
        </div>
      )}
      {mode === "equal" && (
        <div className="choices">
          <Button
            type="button"
            variant="text"
            onClick={() =>
              setChecked(Object.fromEntries(flat.members.map((m) => [m.uid, true])))
            }
          >
            Select all
          </Button>
          <Button
            type="button"
            variant="text"
            onClick={() =>
              setChecked(
                Object.fromEntries(
                  flat.members.map((m) => [m.uid, m.uid === user.id]),
                ),
              )
            }
          >
            Just me
          </Button>
        </div>
      )}
      <div className="split-list">
        {flat.members.map(({ uid, name }) => (
          <label className="line" key={uid + mode}>
            <span>{name}</span>
            {mode === "equal" ? (
              <m3e-checkbox
                aria-label={"Include " + name}
                checked={Boolean(checked[uid])}
                onChange={(e) =>
                  setChecked((prev) => ({ ...prev, [uid]: e.target.checked }))
                }
              />
            ) : (
              <input
                className="weight-input num"
                inputMode="decimal"
                placeholder={mode === "shares" ? "Shares" : "0"}
                value={weightsMap[uid] || ""}
                onChange={(e) =>
                  setWeightsMap((prev) => ({ ...prev, [uid]: e.target.value }))
                }
              />
            )}
          </label>
        ))}
      </div>
      <div className="choices">
        <Button disabled={busy}>Save expense</Button>
        <Button type="button" variant="outlined" onClick={cancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function DiscussionForm({ expenseId, disputed, canResolve, save, busy }) {
  const [message, setMessage] = useState("");
  function send(resolve) {
    const trimmed = message.trim();
    if (!trimmed) return;
    save("discussion", { message: trimmed, resolve }, expenseId, () =>
      setMessage(""),
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send(false);
      }}
    >
      <Field>
        Comment
        <input
          required
          maxLength="80"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </Field>
      <div className="choices">
        <Button type="submit" disabled={busy || !message.trim()}>
          {disputed ? "Reply" : "Open dispute"}
        </Button>
        {disputed && canResolve && (
          <Button
            type="button"
            variant="tonal"
            disabled={busy || !message.trim()}
            onClick={() => send(true)}
          >
            Resolve with comment
          </Button>
        )}
      </div>
    </form>
  );
}

export function Expenses(props) {
  const { flat, name, user, admin, save, busy, amount } = props;
  const [item, setItem] = useState(null);
  const [subView, setSubView] = useState("bills");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteShop, setDeleteShop] = useState(null);
  const activeItem = item || (props.add ? {} : null);

  if (activeItem)
    return (
      <Editor
        {...props}
        item={activeItem}
        cancel={() => {
          setItem(null);
          props.close();
        }}
      />
    );

  const q = search.trim().toLowerCase();
  const visible = flat.expenses.filter((e) => {
    if (filter === "mine" && e.payer !== user.id) return false;
    if (filter === "disputed" && !e.disputed) return false;
    if (filter === "monthly" && !e.next) return false;
    if (
      q &&
      !(
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        (e.note || "").toLowerCase().includes(q) ||
        name(e.payer).toLowerCase().includes(q)
      )
    )
      return false;
    return true;
  });

  return (
    <>
      <div className="line view-switch-bar">
        <M3eSegmentedChoices
          label="Expenses view"
          value={subView}
          options={[
            { value: "bills", label: "Bills (" + flat.expenses.length + ")", icon: "receipt_long" },
            { value: "shopping", label: "Shopping (" + flat.shopping.length + ")", icon: "shopping_cart" },
          ]}
          onChange={setSubView}
        />
        {subView === "bills" && (
          <Button
            className="desktop-only"
            icon="add"
            onClick={() => setItem({})}
          >
            Add expense
          </Button>
        )}
      </div>

      {subView === "shopping" ? (
        <div className="card-block">
          <div className="pad shop-card">
            <h2>Shared shopping list</h2>
            <small>Add items fast; tap “I paid · split” after buying to log a bill.</small>
            {!flat.shopping.length && (
              <Empty icon="shopping_cart">Nothing to buy yet.</Empty>
            )}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                save(
                  "shopping",
                  { title: form.elements.item.value.trim() },
                  null,
                  () => form.reset(),
                );
              }}
            >
              <div className="inline-form">
                <Field>
                  Add item
                  <input name="item" required maxLength="80" placeholder="e.g. Milk" />
                </Field>
                <Button disabled={busy} icon="add">
                  Add
                </Button>
              </div>
            </form>
            <div className="setting-group">
              <small>Quick-add staples</small>
              <div className="choices">
                {SHOPPING_QUICK_ADD.map((staple) => {
                  const already = flat.shopping.some(
                    (s) => s.title.toLowerCase() === staple.toLowerCase(),
                  );
                  return (
                    <m3e-filter-chip
                      key={staple}
                      disabled={busy || already}
                      selected={already}
                      onClick={() => save("shopping", { title: staple })}
                    >
                      {staple}
                    </m3e-filter-chip>
                  );
                })}
              </div>
            </div>
            {flat.shopping.map((shopItem) => (
              <form
                className="shop-row"
                key={shopItem._id}
                onSubmit={(event) => {
                  event.preventDefault();
                  try {
                    const cost = paise(event.currentTarget.elements.cost.value);
                    if (cost <= 0) return;
                    save("shopping", { total: cost }, shopItem._id);
                  } catch {
                    // HTML pattern guards input
                  }
                }}
              >
                <div className="line">
                  <b>{shopItem.title}</b>
                  <Action
                    type="button"
                    label={"Remove " + shopItem.title}
                    icon="delete"
                    disabled={busy}
                    onClick={() => setDeleteShop(shopItem)}
                  />
                </div>
                <div className="inline-form">
                  <Field>
                    Amount paid (₹)
                    <input
                      required
                      name="cost"
                      inputMode="decimal"
                      pattern="[0-9]+([.][0-9]{1,2})?"
                      placeholder="0.00"
                    />
                  </Field>
                  <Button disabled={busy}>I paid · split</Button>
                </div>
              </form>
            ))}
          </div>
        </div>
      ) : (
        <>

      <div className="filter-bar">
        <m3e-search-bar
          clearable
          clear-label="Clear search"
          onclear={() => setSearch("")}
        >
          <Icon name="search" slot="leading" />
          <input
            slot="input"
            type="search"
            aria-label="Search expenses"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, category, or payer"
            data-search-input="true"
          />
        </m3e-search-bar>
        <div className="choices">
          {[
            ["all", "All (" + flat.expenses.length + ")"],
            [
              "mine",
              "You paid (" +
                flat.expenses.filter((e) => e.payer === user.id).length +
                ")",
            ],
            [
              "disputed",
              "Disputed (" +
                flat.expenses.filter((e) => e.disputed).length +
                ")",
            ],
            [
              "monthly",
              "Monthly (" + flat.expenses.filter((e) => e.next).length + ")",
            ],
          ].map(([key, label]) => (
            <m3e-filter-chip
              key={key}
              selected={filter === key}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </m3e-filter-chip>
          ))}
        </div>
      </div>

      {!visible.length && (
        <Empty
          icon="receipt_long"
          action={
            flat.expenses.length > 0 && (
              <Button
                variant="tonal"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
              >
                Clear filters
              </Button>
            )
          }
        >
          {flat.expenses.length
            ? "No expenses match your filter."
            : "No expenses here yet. Add a bill to start splitting."}
        </Empty>
      )}

      {visible.map((e) => {
        const canEdit = admin || e.creator === user.id;
        return (
          <m3e-expansion-panel key={e._id}>
            <div slot="header">
              <div className="row">
                <span className="tile">
                  <Icon
                    name={
                      e.disputed
                        ? "chat"
                        : e.next
                          ? "event_repeat"
                          : categoryIcon(e.category)
                    }
                  />
                </span>
                <div className="row-main">
                  <b>{e.title}</b>
                  <small>
                    {e.disputed ? "Disputed · " : e.next ? "Monthly · " : ""}
                    {name(e.payer)} paid · {friendlyDate(e.date)}
                  </small>
                </div>
                <b className="num">{amount(e.total)}</b>
              </div>
            </div>
            <div className="pad">
              <div className="choices">
                <StatusBadge tone="neutral" icon={categoryIcon(e.category)}>
                  {e.category}
                </StatusBadge>
                <StatusBadge tone="neutral">Split: {e.mode}</StatusBadge>
                {e.disputed && (
                  <StatusBadge tone="neg" icon="chat">
                    Disputed
                  </StatusBadge>
                )}
                {e.next && (
                  <StatusBadge tone="pos" icon="event_repeat">
                    Next due {friendlyDate(e.next)}
                  </StatusBadge>
                )}
              </div>
              {e.note && <p className="comment-line">{e.note}</p>}
              <div className="split-breakdown">
                {e.parts.map((p) => (
                  <div className="line" key={p.id}>
                    <span>{name(p.id)}</span>
                    <b className="num">{amount(p.amount)}</b>
                  </div>
                ))}
              </div>
              <div className="discussion-block">
                <h3>Discussion ({e.comments.length})</h3>
                {e.comments.map((line, i) => (
                  <p className="comment-line" key={i}>
                    {line}
                  </p>
                ))}
                <DiscussionForm
                  expenseId={e._id}
                  disputed={e.disputed}
                  canResolve={canEdit}
                  save={save}
                  busy={busy}
                />
              </div>
              {canEdit && (
                <div className="choices">
                  <Button
                    variant="outlined"
                    icon="event_repeat"
                    disabled={busy}
                    onClick={() =>
                      save(
                        "monthly",
                        { action: e.next ? "stop" : "start" },
                        e._id,
                      )
                    }
                  >
                    {e.next ? "Stop monthly" : "Repeat monthly"}
                  </Button>
                  {e.next && (
                    <Button
                      disabled={e.next > today() || busy}
                      onClick={() =>
                        save(
                          "monthly",
                          { action: "generate", due: e.next },
                          e._id,
                        )
                      }
                    >
                      Post {e.next}
                    </Button>
                  )}
                  <Button
                    variant="outlined"
                    icon="content_copy"
                    disabled={busy}
                    onClick={() =>
                      setItem({
                        ...e,
                        _id: undefined,
                        date: today(),
                      })
                    }
                  >
                    Duplicate
                  </Button>
                  <Button
                    variant="outlined"
                    icon="edit"
                    disabled={busy}
                    onClick={() => setItem(e)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="tonal"
                    icon="delete"
                    disabled={busy}
                    onClick={() => setDeleteTarget(e)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </m3e-expansion-panel>
        );
      })}
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={"Delete \"" + (deleteTarget?.title || "expense") + "\"?"}
        body="Balances will be recalculated immediately for every flatmate."
        confirmLabel="Delete expense"
        destructive
        busy={busy}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) save("expenses", undefined, deleteTarget._id);
        }}
      />
      <ConfirmDialog
        open={Boolean(deleteShop)}
        title={"Remove \"" + (deleteShop?.title || "item") + "\"?"}
        body="This removes the item from the shared shopping list without adding an expense."
        confirmLabel="Remove item"
        destructive
        busy={busy}
        onClose={() => setDeleteShop(null)}
        onConfirm={() => {
          if (deleteShop)
            save("shopping", undefined, deleteShop._id, undefined, "DELETE");
        }}
      />
    </>
  );
}
