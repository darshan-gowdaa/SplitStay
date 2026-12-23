import { useState } from "react";
import {
  Action,
  Button,
  Field,
  Avatar,
  Card,
  Empty,
  ConfirmDialog,
  M3eSegmentedChoices,
  M3eSelect,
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
  const [assignee, setAssignee] = useState(user.id);
  const [rotation, setRotation] = useState("7");
  const doneCount = flat.chores.filter((c) => c.done).length;
  const now = today();
  const activeChores = flat.chores.filter((c) => !c.done);
  const maxLoad = Math.max(
    1,
    ...flat.members.map(
      (m) => activeChores.filter((c) => c.uid === m.uid).length,
    ),
  );
  function suggestFairest() {
    const pick = [...flat.members].sort((a, b) => {
      const ca = activeChores.filter((c) => c.uid === a.uid).length;
      const cb = activeChores.filter((c) => c.uid === b.uid).length;
      return ca - cb || a.name.localeCompare(b.name);
    })[0];
    if (pick) setAssignee(pick.uid);
  }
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
        <M3eSegmentedChoices
          label="Filter chores"
          value={filter}
          options={[
            ["all", "All (" + flat.chores.length + ")"],
            ["mine", "Mine (" + flat.chores.filter((c) => c.uid === user.id).length + ")"],
            ["overdue", "Overdue (" + flat.chores.filter((c) => !c.done && c.due < now).length + ")"],
          ]}
          onChange={setFilter}
        />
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
                {!c.done && (
                  <div className="choices">
                    {canAct && (
                      <Button
                        icon="check"
                        variant={c.uid === user.id ? "filled" : "tonal"}
                        disabled={busy}
                        onClick={() => save("chores", {}, c._id)}
                      >
                        Mark done
                      </Button>
                    )}
                    {c.uid !== user.id && (
                      <Button
                        icon="front_hand"
                        variant="text"
                        disabled={busy}
                        onClick={() =>
                          save("chores", { uid: user.id }, c._id, undefined, "PATCH")
                        }
                      >
                        Claim
                      </Button>
                    )}
                  </div>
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
            <m3e-list variant="segmented" className="seg-list">
              {flat.members.map((m) => {
                const count = activeChores.filter((c) => c.uid === m.uid).length;
                return (
                  <m3e-list-item key={m.uid}>
                    <Avatar slot="leading" name={m.name} size={32} />
                    <b>{m.name}</b>
                    <span slot="supporting-text">
                      <m3e-linear-progress-indicator
                        aria-label={m.name + " active chores"}
                        value={(100 * count) / maxLoad}
                      />
                    </span>
                    <small slot="trailing" className="num">
                      {count} active
                    </small>
                  </m3e-list-item>
                );
              })}
            </m3e-list>
          </Card>
        )}
        <Card>
          <div className="line">
            <h2>New chore</h2>
            <Button
              type="button"
              variant="text"
              icon="balance"
              onClick={suggestFairest}
            >
              Suggest fairest
            </Button>
          </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const data = Object.fromEntries(new FormData(form));
            save(
              "chores",
              {
                title: data.title,
                due: data.due,
                uid: assignee,
                days: Number(rotation),
              },
              null,
              () => form.reset(),
            );
          }}
        >
          <Field>
            Chore name
            <input name="title" required maxLength="80" placeholder="e.g. Clean kitchen" />
          </Field>
          <M3eSelect
            label="Assign to"
            name="uid"
            value={assignee}
            options={flat.members.map((m) => ({ value: m.uid, label: m.name }))}
            onChange={setAssignee}
          />
          <Field>
            Due date
            <input type="date" required name="due" defaultValue={today()} />
          </Field>
          <M3eSelect
            label="Rotation"
            name="days"
            value={rotation}
            options={[
              { value: "0", label: "Once" },
              { value: "1", label: "Daily" },
              { value: "7", label: "Weekly" },
              { value: "14", label: "Fortnightly" },
              { value: "30", label: "Monthly" },
            ]}
            onChange={setRotation}
          />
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
