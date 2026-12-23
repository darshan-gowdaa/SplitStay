import { useState } from "react";
import {
  Action,
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  Empty,
  Field,
  M3eSegmentedChoices,
  M3eSelect,
} from "../../design-system/components/Button.jsx";
import { friendlyDate, today } from "../../lib/format.js";

const ROTATION_LABELS = {
  0: "Once",
  1: "Daily",
  7: "Weekly",
  14: "Fortnightly",
  30: "Monthly",
};

function offsetIso(baseIso, days) {
  const ms = Date.parse(baseIso + "T12:00:00Z");
  return new Date(ms + days * 86400000).toISOString().slice(0, 10);
}

export function Chores({ flat, user, admin, name, save, busy }) {
  const [filter, setFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editAssignee, setEditAssignee] = useState(user.id);
  const [assignee, setAssignee] = useState(user.id);
  const [rotation, setRotation] = useState("7");
  const now = today();
  const [due, setDue] = useState(now);
  const doneCount = flat.chores.filter((c) => c.done).length;
  const activeChores = flat.chores.filter((c) => !c.done);
  const maxLoad = Math.max(
    1,
    ...flat.members.map(
      (m) => activeChores.filter((c) => c.uid === m.uid).length,
    ),
  );

  const duePresets = [
    { label: "Today", value: now },
    { label: "Tomorrow", value: offsetIso(now, 1) },
    { label: "+7d", value: offsetIso(now, 7) },
  ];

  function suggestFairest() {
    const pick = [...flat.members].sort((a, b) => {
      const ca = activeChores.filter((c) => c.uid === a.uid).length;
      const cb = activeChores.filter((c) => c.uid === b.uid).length;
      return ca - cb || a.name.localeCompare(b.name);
    })[0];
    if (pick) setAssignee(pick.uid);
  }

  function openReassign(c) {
    setEditTarget(c);
    setEditAssignee(c.uid);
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
            value={(100 * doneCount) / flat.chores.length}
          />
        )}
        <M3eSegmentedChoices
          label="Filter chores"
          value={filter}
          options={[
            ["all", "All (" + flat.chores.length + ")"],
            [
              "mine",
              "Mine (" + flat.chores.filter((c) => c.uid === user.id).length + ")",
            ],
            [
              "overdue",
              "Overdue (" +
                flat.chores.filter((c) => !c.done && c.due < now).length +
                ")",
            ],
          ]}
          onChange={setFilter}
        />
        {!visible.length && (
          <Empty
            icon="task_alt"
            action={
              filter !== "all" && (
                <Button variant="tonal" onClick={() => setFilter("all")}>
                  Clear filters
                </Button>
              )
            }
          >
            {flat.chores.length
              ? "No chores match this filter"
              : "No chores assigned yet"}
          </Empty>
        )}
        {visible.map((c) => {
          const overdue = !c.done && c.due < now;
          const isToday = !c.done && c.due === now;
          const canAct = admin || user.id === c.uid;
          return (
            <div className="task" key={c._id}>
              <div className="ledger-row-head">
                <Avatar name={name(c.uid)} size={36} />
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
                  <span className="status-inline pos">
                    <span className="status-dot" aria-hidden="true" />
                    Done
                  </span>
                ) : overdue ? (
                  <span className="status-inline neg num">
                    <span className="status-dot" aria-hidden="true" />
                    Overdue · {friendlyDate(c.due)}
                  </span>
                ) : isToday ? (
                  <span className="status-inline warn num">
                    <span className="status-dot" aria-hidden="true" />
                    Today
                  </span>
                ) : (
                  <span className="status-inline neutral num">
                    <span className="status-dot" aria-hidden="true" />
                    {friendlyDate(c.due)}
                  </span>
                )}
                {!c.done && (
                  <div className="action-row">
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
                    {admin && (
                      <Button
                        icon="edit"
                        variant="text"
                        disabled={busy}
                        onClick={() => openReassign(c)}
                      >
                        Edit chore
                      </Button>
                    )}
                    {!admin && c.uid !== user.id && (
                      <Button
                        icon="front_hand"
                        variant="text"
                        disabled={busy}
                        onClick={() =>
                          save(
                            "chores",
                            { uid: user.id },
                            c._id,
                            undefined,
                            "PATCH",
                          )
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
            <div>
              <h2>Workload balance</h2>
              <small>Active chores per flatmate</small>
            </div>
            <div className="ledger-list">
              {flat.members.map((m) => {
                const count = activeChores.filter((c) => c.uid === m.uid).length;
                return (
                  <div className="ledger-row-stack" key={m.uid}>
                    <div className="ledger-row-head">
                      <Avatar name={m.name} size={32} />
                      <div className="row-main">
                        <b>{m.name}</b>
                      </div>
                      <small className="num">{count} active</small>
                    </div>
                    <m3e-linear-progress-indicator
                      aria-label={m.name + " active chores"}
                      value={(100 * count) / maxLoad}
                    />
                  </div>
                );
              })}
            </div>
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
                  due: due || today(),
                  uid: assignee,
                  days: Number(rotation),
                },
                null,
                () => {
                  form.reset();
                  setDue(today());
                },
              );
            }}
          >
            <Field>
              Chore name
              <input
                name="title"
                required
                maxLength="80"
                placeholder="e.g. Clean kitchen"
              />
            </Field>
            <M3eSelect
              label="Assign to"
              name="uid"
              value={assignee}
              options={flat.members.map((m) => ({ value: m.uid, label: m.name }))}
              onChange={setAssignee}
            />
            <div className="setting-group">
              <Field>
                Due date
                <input
                  type="date"
                  required
                  name="due"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                />
              </Field>
              <div className="due-chips">
                {duePresets.map((preset) => (
                  <m3e-filter-chip
                    key={preset.label}
                    selected={due === preset.value}
                    aria-pressed={due === preset.value}
                    onClick={() => setDue(preset.value)}
                  >
                    {preset.label}
                  </m3e-filter-chip>
                ))}
              </div>
            </div>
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
      {editTarget && (
        <m3e-dialog
          open
          dismissible
          close-label="Close chore dialog"
          onclosed={() => setEditTarget(null)}
          aria-label="Edit chore assignee"
        >
          <h2 slot="header">Reassign “{editTarget.title}”</h2>
          <div className="upi-sheet">
            <small className="num">
              Due {friendlyDate(editTarget.due)} ·{" "}
              {ROTATION_LABELS[editTarget.days] || editTarget.days + "d"}
            </small>
            <M3eSelect
              label="Assign to"
              value={editAssignee}
              options={flat.members.map((m) => ({ value: m.uid, label: m.name }))}
              onChange={setEditAssignee}
            />
          </div>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={busy || editAssignee === editTarget.uid}
              icon="check"
              onClick={() => {
                save(
                  "chores",
                  { uid: editAssignee },
                  editTarget._id,
                  () => setEditTarget(null),
                  "PATCH",
                );
              }}
            >
              Save assignee
            </Button>
          </div>
        </m3e-dialog>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={"Delete \"" + (deleteTarget?.title || "chore") + "\"?"}
        body="Removes the chore and stops its rotation."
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
