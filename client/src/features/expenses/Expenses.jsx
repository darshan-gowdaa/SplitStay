import { useState } from "react";
import "@m3e/web/expansion-panel";
import { Button, Field, Icon } from "../../design-system/components/Button.jsx";
import { today, rupees, paise } from "../../lib/format.js";
function Editor({ item = {}, flat, user, save, cancel, busy }) {
  const [mode, set] = useState(item.mode || "equal");
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const ids = flat.members.map((m) => m.uid).filter((id) => data[id]);
    const weights = ids.map((id) =>
      mode === "equal"
        ? 1
        : mode === "shares"
          ? Number(data[id])
          : paise(data[id]),
    );
    for (const m of flat.members) delete data[m.uid];
    save(
      "expenses",
      { ...data, total: paise(data.total), mode, ids, weights },
      item._id,
      cancel,
    );
  }
  return (
    <form onSubmit={submit}>
      <h2>{item._id ? "Edit expense" : "Add expense"}</h2>
      <Field>
        Description
        <input required name="title" defaultValue={item.title} />
      </Field>
      <Field>
        Amount (₹)
        <input
          name="total"
          required
          inputMode="decimal"
          pattern="[0-9]+([.][0-9]{1,2})?"
          defaultValue={item.total ? item.total / 100 : ""}
        />
      </Field>
      <Field>
        Category
        <input
          required
          name="category"
          defaultValue={item.category || "Groceries"}
        />
      </Field>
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
        Paid by
        <select name="payer" defaultValue={item.payer || user.id}>
          {flat.members.map((m) => (
            <option key={m.uid} value={m.uid}>
              {m.name}
            </option>
          ))}
        </select>
      </Field>
      <Field>
        Split
        <select value={mode} onChange={(e) => set(e.target.value)}>
          {["equal", "exact", "percentage", "shares"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </Field>
      <p>
        {
          {
            equal: "Select participants",
            exact: "Enter rupees per person",
            percentage: "Enter percentages totalling 100",
            shares: "Enter whole shares",
          }[mode]
        }
      </p>
      {flat.members.map(({ uid, name }) => {
        const weight = item.weights?.[item.ids.indexOf(uid)];
        return (
          <label className="line" key={uid + mode}>
            {name}
            {mode === "equal" ? (
              <m3e-checkbox
                name={uid}
                checked={!item.ids || item.ids.includes(uid)}
              />
            ) : (
              <input
                inputMode="decimal"
                pattern={
                  mode === "shares" ? "[0-9]+" : "[0-9]+([.][0-9]{1,2})?"
                }
                name={uid}
                placeholder="Leave blank to exclude"
                defaultValue={
                  mode === item.mode && weight != null
                    ? weight / (mode === "shares" ? 1 : 100)
                    : ""
                }
              />
            )}
          </label>
        );
      })}
      <Button disabled={busy}>Save expense</Button>
      <Button type="button" variant="outlined" onClick={cancel}>
        Cancel
      </Button>
    </form>
  );
}
export function Expenses(props) {
  const [item, set] = useState(props.add ? {} : null);
  const { flat, name, user, admin, save } = props;
  if (item)
    return (
      <Editor
        {...props}
        item={item}
        cancel={() => {
          set(null);
          props.close();
        }}
      />
    );
  return (
    <>
      <m3e-expansion-panel className="shopping">
        <div slot="header">
          <Icon name="shopping_cart" /> Shopping list ({flat.shopping.length})
        </div>
        {!flat.shopping.length && <p>Nothing to buy yet.</p>}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            save("shopping", { title: form.elements.item.value }, null, () =>
              form.reset(),
            );
          }}
        >
          <Field>
            Shopping item
            <input name="item" required maxLength="80" />
          </Field>
          <Button>Add item</Button>
        </form>
        {flat.shopping.map((item) => (
          <form
            key={item._id}
            onSubmit={(event) => {
              event.preventDefault();
              save(
                "shopping",
                { total: paise(event.currentTarget.elements.cost.value) },
                item._id,
              );
            }}
          >
            <Field>
              {item.title} · amount paid (₹)
              <input
                required
                name="cost"
                inputMode="decimal"
                pattern="[0-9]+([.][0-9]{1,2})?"
              />
            </Field>
            <Button>I paid · split equally</Button>
          </form>
        ))}
      </m3e-expansion-panel>
      <div className="line">
        <h2>Shared bills</h2>
        <Button icon="add" onClick={() => set({})}>
          Add expense
        </Button>
      </div>
      {!flat.expenses.length && (
        <p>No expenses here yet. Add a bill to start splitting.</p>
      )}
      {flat.expenses.map((e) => (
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
                        : "receipt_long"
                  }
                />
              </span>
              <div>
                <b>
                  {e.title} · {rupees(e.total)}
                </b>
                <small>
                  {e.disputed ? "Disputed · " : e.next ? "Monthly · " : ""}
                  {name(e.payer)} paid ·{" "}
                  {new Date(e.date).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                  })}
                </small>
              </div>
            </div>
          </div>
          <div className="pad">
            {e.category}
            <details>
              <summary>Split · {e.mode}</summary>
              {e.parts.map((p) => (
                <p key={p.id}>
                  {name(p.id)} {rupees(p.amount)}
                </p>
              ))}
            </details>
            <details>
              <summary>
                {e.disputed ? "Disputed" : "Discuss expense"} ·{" "}
                {e.comments.length}
              </summary>
              {e.comments.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  save(
                    "discussion",
                    {
                      message: form.elements.message.value,
                      resolve: event.nativeEvent.submitter.value === "resolve",
                    },
                    e._id,
                    () => form.reset(),
                  );
                }}
              >
                <Field>
                  Comment
                  <input name="message" required maxLength="80" />
                </Field>
                <Button>{e.disputed ? "Reply" : "Open dispute"}</Button>
                {e.disputed && (admin || e.creator === user.id) && (
                  <Button value="resolve">Resolve with comment</Button>
                )}
              </form>
            </details>
            {(admin || e.creator === user.id) && (
              <article>
                <Button
                  variant="outlined"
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
                    disabled={e.next > today() || props.busy}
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
              </article>
            )}
            {(admin || e.creator === user.id) && (
              <article>
                <Button variant="outlined" onClick={() => set(e)}>
                  Edit
                </Button>
                <Button
                  variant="tonal"
                  onClick={() =>
                    confirm("Delete this expense?") &&
                    save("expenses", undefined, e._id)
                  }
                >
                  Delete
                </Button>
              </article>
            )}
          </div>
        </m3e-expansion-panel>
      ))}
    </>
  );
}
