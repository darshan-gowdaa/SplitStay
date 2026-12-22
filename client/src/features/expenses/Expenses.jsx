import { useState } from "react";
import { Button } from "../../design-system/components/Button.jsx";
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
      <label>
        Description
        <input required name="title" defaultValue={item.title} />
      </label>
      <label>
        Amount (₹)
        <input
          name="total"
          required
          inputMode="decimal"
          pattern="[0-9]+([.][0-9]{1,2})?"
          defaultValue={item.total ? item.total / 100 : ""}
        />
      </label>
      <label>
        Category
        <input
          required
          name="category"
          defaultValue={item.category || "Groceries"}
        />
      </label>
      <label>
        Date
        <input
          name="date"
          type="date"
          required
          defaultValue={item.date || today()}
        />
      </label>
      <label>
        Paid by
        <select name="payer" defaultValue={item.payer || user.id}>
          {flat.members.map((m) => (
            <option key={m.uid} value={m.uid}>
              {m.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Split
        <select value={mode} onChange={(e) => set(e.target.value)}>
          {["equal", "exact", "percentage", "shares"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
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
          <label key={uid + mode}>
            {name}
            {mode === "equal" ? (
              <input
                type="checkbox"
                name={uid}
                defaultChecked={!item.ids || item.ids.includes(uid)}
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
  const [item, set] = useState(null);
  const { flat, name, user, admin, save } = props;
  if (item) return <Editor {...props} item={item} cancel={() => set(null)} />;
  return (
    <>
      <Button onClick={() => set({})}>＋ Add expense</Button>
      {flat.expenses.map((e) => (
        <section key={e._id}>
          <strong>
            {e.title} · {rupees(e.total)}
          </strong>
          {e.category} · {e.date} · Paid by {name(e.payer)}
          <details>
            <summary>Split · {e.mode}</summary>
            {e.parts.map((p) => (
              <p key={p.id}>
                {name(p.id)} {rupees(p.amount)}
              </p>
            ))}
          </details>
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
        </section>
      ))}
    </>
  );
}
