import { useState } from "react";
import {
  Action,
  Button,
  Field,
  Avatar,
  Card,
  Empty,
  ConfirmDialog,
  StatusBadge,
} from "../../design-system/components/Button.jsx";
import { friendlyDate, today } from "../../lib/format.js";

const ROTATION_LABELS = {
  0: "Once",
  1: "Daily",
  7: "Weekly",
  14: "Fortnightly",
  30: "Monthly",
};

export function Chores({ flat, user, admin, name, save, busy }) {
  const [filter, setFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const doneCount = flat.chores.filter((c) => c.done).length;
  const now = today();
  const activeChores = flat.chores.filter((c) => !c.done);
  const maxLoad = Math.max(
    1,
    ...flat.members.map(
      (m) => activeChores.filter((c) => c.uid === m.uid).length,
    ),
  );
  const visible = flat.chores.filter((c) => {
    if (filter === "mine") return c.uid === user.id;
    if (filter === "overdue") return !c.done && c.due < now;
    return true;
  });
  return (
    <div className="grid chores">
      <Card>
        <div className="line">
          <h2>Task list</h2>
          <small className="num">
            {doneCount} of {flat.chores.length} done
          </small>
        </div>
        {flat.chores.length > 0 && (
          <m3e-linear-progress-indicator
            aria-label="Tasks completed"
            variant="wavy"
            value={(100 * doneCount) / flat.chores.length}
          />
        )}
        <div className="choices">
          {[
            ["all", "All"],
            ["mine", "Mine"],
            ["overdue", "Overdue"],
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
        {!visible.length && (
          <Empty icon="task_alt">
            {flat.chores.length
              ? "No chores match this filter."
              : "No chores assigned yet."}
          </Empty>
        )}
        {visible.map((c) => {
          const overdue = !c.done && c.due < now;
          const canAct = admin || user.id === c.uid;
          return (
            <div className="task" key={c._id}>
              <div className="row">
                <Avatar name={name(c.uid)} />
                <div className="row-main">
                  <b>{c.title}</b>
                  <small>
                    {name(c.uid)} · {ROTATION_LABELS[c.days] || c.days + "d"}
                  </small>
                </div>
                {canAct && (
                  <Action
                    label={"Delete " + c.title}
                    icon="delete"
                    disabled={busy}
                    onClick={() => setDeleteTarget(c)}
                  />
                )}
              </div>
              <div className="line">
                {c.done ? (
                  <StatusBadge tone="pos" icon="check_circle">
                    Done
                  </StatusBadge>
                ) : overdue ? (
                  <StatusBadge tone="neg" icon="schedule">
                    Overdue · {friendlyDate(c.due)}
                  </StatusBadge>
                ) : (
                  <StatusBadge tone={c.due === now ? "warn" : "neutral"}>
                    {friendlyDate(c.due)}
                  </StatusBadge>
                )}
                {!c.done && canAct && (
                  <Button
                    icon="check"
                    variant={c.uid === user.id ? "filled" : "tonal"}
                    disabled={busy}
                    onClick={() => save("chores", {}, c._id)}
                  >
                    Mark done
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </Card>
      <div className="side-stack">
        {activeChores.length > 0 && (
          <Card>
            <h2>Workload balance</h2>
            <small>Active chores assigned per flatmate</small>
            {flat.members.map((m) => {
              const count = activeChores.filter((c) => c.uid === m.uid).length;
              return (
                <div className="workload-row" key={m.uid}>
                  <div className="line">
                    <span className="actions">
                      <Avatar name={m.name} size={28} />
                      <b>{m.name}</b>
                    </span>
                    <small className="num">
                      {count} active
                    </small>
                  </div>
                  <m3e-linear-progress-indicator
                    aria-label={m.name + " active chores"}
                    value={(100 * count) / maxLoad}
                  />
                </div>
              );
            })}
          </Card>
        )}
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
            <input name="title" required maxLength="80" placeholder="e.g. Clean kitchen" />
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
            <select name="days" defaultValue="7">
              <option value="0">Once</option>
              <option value="1">Daily</option>
              <option value="7">Weekly</option>
              <option value="14">Fortnightly</option>
              <option value="30">Monthly</option>
            </select>
          </Field>
          <Button icon="add" disabled={busy}>
            Assign chore
          </Button>
        </form>
      </Card>
      </div>
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={"Delete \"" + (deleteTarget?.title || "chore") + "\"?"}
        body="This removes the chore and stops its rotation."
        confirmLabel="Delete chore"
        destructive
        busy={busy}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget)
            save("chores", undefined, deleteTarget._id, undefined, "DELETE");
        }}
      />
    </div>
  );
}
