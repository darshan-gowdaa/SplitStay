import {
  Button,
  Field,
  Avatar,
  Card,
  Empty,
} from "../../design-system/components/Button.jsx";
import { today } from "../../lib/format.js";
export function Chores({ flat, user, admin, name, save, busy }) {
  return (
    <>
      <div className="grid chores">
        <Card>
          <div className="line">
            <h2>Task list</h2>
            <small>
              {flat.chores.filter((c) => c.done).length} of {flat.chores.length}{" "}
              done
            </small>
          </div>
          {!flat.chores.length ? (
            <Empty>No chores assigned yet.</Empty>
          ) : (
            <m3e-linear-progress-indicator
              aria-label="Tasks completed"
              variant="wavy"
              value={
                (100 * flat.chores.filter((c) => c.done).length) /
                flat.chores.length
              }
            />
          )}
          {flat.chores.map((c) => (
            <div className="task" key={c._id}>
              <div className="row">
                <Avatar name={name(c.uid)} />
                <div>
                  <b>{c.title}</b>
                  <small>
                    {name(c.uid)} ·{" "}
                    {c.days === 7 ? "Weekly" : c.days ? "Daily" : "Once"}
                  </small>
                </div>
              </div>
              <div className="line">
                <span
                  className={c.done ? "done" : c.due < today() ? "late" : ""}
                >
                  {c.done
                    ? "Done"
                    : c.due < today()
                      ? "Overdue · " + c.due
                      : c.due === today()
                        ? "Today"
                        : c.due}
                </span>
                {!c.done && (admin || user.id === c.uid) && (
                  <Button
                    icon="check"
                    variant="tonal"
                    disabled={busy}
                    onClick={() => save("chores", {}, c._id)}
                  >
                    Mark done
                  </Button>
                )}
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <h2>New chore</h2>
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
            <Field>
              Chore name
              <input name="title" required />
            </Field>
            <Field>
              Assign to
              <select name="uid" defaultValue={user.id}>
                {flat.members.map((m) => (
                  <option value={m.uid} key={m.uid}>
                    {m.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field>
              Due date
              <input type="date" required name="due" defaultValue={today()} />
            </Field>
            <Field>
              Rotation
              <select name="days">
                <option value="0">Once</option>
                <option value="1">Daily</option>
                <option value="7">Weekly</option>
              </select>
            </Field>
            <Button disabled={busy}>Assign chore</Button>
          </form>
        </Card>
      </div>
    </>
  );
}
