import { Button } from "../../design-system/components/Button.jsx";
import { today } from "../../lib/format.js";
export function Chores({ flat, user, admin, name, save, busy }) {
  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const data = Object.fromEntries(new FormData(form));
          save("chores", { ...data, days: Number(data.days) }, null, () =>
            form.reset(),
          );
        }}
      >
        <label>
          Chore name
          <input name="title" required />
        </label>
        <label>
          Assign to
          <select name="uid" defaultValue={user.id}>
            {flat.members.map((m) => (
              <option value={m.uid} key={m.uid}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Due date
          <input type="date" required name="due" defaultValue={today()} />
        </label>
        <label>
          Rotation
          <select name="days">
            <option value="0">Once</option>
            <option value="1">Daily</option>
            <option value="7">Weekly</option>
          </select>
        </label>
        <Button disabled={busy}>Assign chore</Button>
      </form>
      {flat.chores.map((c) => (
        <section key={c._id}>
          {c.title} · {name(c.uid)} · {c.due}{" "}
          {c.done ? "Done" : c.due < today() ? "Overdue" : ""}
          {!c.done && (admin || user.id === c.uid) && (
            <Button disabled={busy} onClick={() => save("chores", {}, c._id)}>
              Mark done
            </Button>
          )}
        </section>
      ))}
    </>
  );
}
