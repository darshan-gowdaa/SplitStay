import { useState } from "react";
import { Action, Avatar, Button, Card, Empty, Icon } from "../../design-system/components/Button.jsx";
import { ConfirmDialog, M3eSegmentedChoices, M3eSelect } from "../../design-system/components/Controls.jsx";
import { Counter, Progress } from "../../design-system/components/Motion.jsx";
import { friendlyDate, today } from "../../lib/format.js";
import { ChoreForm } from "./ChoreForm.jsx";

const ROTATION_LABELS = {
  0: "Once",
  1: "Daily",
  7: "Weekly",
  14: "Fortnightly",
  30: "Monthly",
};

export function Chores({ flat, user, admin, name, save, busy, calm }) {
  const [filter, setFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editAssignee, setEditAssignee] = useState(user.id);
  const now = today();
  const doneCount = flat.chores.filter((c) => c.done).length;
  const activeChores = flat.chores.filter((c) => !c.done);
  const overdueCount = activeChores.filter((c) => c.due < now).length;

  const visible = flat.chores.filter((c) => {
    if (filter === "mine") return c.uid === user.id;
    if (filter === "overdue") return !c.done && c.due < now;
    return true;
  });

  return (
    <div className="workbench chores chore-workbench">
      <Card className="work-card chore-list-card">
        <div className="line work-card-heading">
          <div className="work-heading-title">
            <span className="work-heading-icon"><Icon name="task_alt" /></span>
            <h2>Task list</h2>
          </div>
          <a className="work-jump-link" href="#new-chore"><Icon name="add" /> New chore</a>
        </div>
        {flat.chores.length > 0 && (
          <div className="chore-progress-band">
            <span><strong className="num"><Counter value={doneCount} calm={calm} /> / {flat.chores.length}</strong> done</span>
            <Progress label="Tasks completed" value={(100 * doneCount) / flat.chores.length} />
          </div>
        )}
        <M3eSegmentedChoices
          label="Filter chores"
          value={filter}
          options={[
            ["all", "All (" + flat.chores.length + ")"],
            ["mine", "Mine (" + flat.chores.filter((c) => c.uid === user.id).length + ")"],
            ["overdue", "Overdue (" + overdueCount + ")"],
          ]}
          onChange={setFilter}
        />
        {!visible.length && (
          <Empty
            icon="task_alt"
            action={filter !== "all" && <Button variant="tonal" onClick={() => setFilter("all")}>Clear filters</Button>}
          >
            {flat.chores.length ? "No chores match this filter" : "No chores assigned yet"}
          </Empty>
        )}
        <div className="chore-task-list">
        {visible.map((c) => {
          const overdue = !c.done && c.due < now;
          const isToday = !c.done && c.due === now;
          const canAct = admin || user.id === c.uid;
          return (
            <div className="task" key={c._id} data-done={c.done} data-optimistic={c.isOptimistic ? "true" : undefined}>
              <div className="ledger-row-head">
                <Avatar name={name(c.uid)} size={36} />
                <div className="row-main">
                  <b>{c.title}</b>
                  <small>{name(c.uid)} · {ROTATION_LABELS[c.days] || c.days + "d"}</small>
                </div>
                {canAct && <Action label={"Delete " + c.title} icon="delete" disabled={busy} onClick={() => setDeleteTarget(c)} />}
              </div>
              <div className="line">
                {c.done ? (
                  <span className="status-inline pos"><span className="status-dot" aria-hidden="true" />Done</span>
                ) : overdue ? (
                  <span className="status-inline neg num"><span className="status-dot" aria-hidden="true" />Overdue · {friendlyDate(c.due)}</span>
                ) : isToday ? (
                  <span className="status-inline warn num"><span className="status-dot" aria-hidden="true" />Today</span>
                ) : (
                  <span className="status-inline neutral num"><span className="status-dot" aria-hidden="true" />{friendlyDate(c.due)}</span>
                )}
                {!c.done && (
                  <div className="action-row">
                    {canAct && (
                      <Button icon="check" variant={c.uid === user.id ? "filled" : "tonal"} disabled={busy} onClick={() => save("chores", {}, c._id)}>
                        Mark done
                      </Button>
                    )}
                    {admin && (
                      <Button icon="edit" variant="text" disabled={busy} onClick={() => { setEditTarget(c); setEditAssignee(c.uid); }}>
                        Edit chore
                      </Button>
                    )}
                    {!admin && c.uid !== user.id && (
                      <Button icon="front_hand" variant="text" disabled={busy} onClick={() => save("chores", { uid: user.id }, c._id, undefined, "PATCH")}>
                        Claim
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        </div>
      </Card>
      <ChoreForm flat={flat} user={user} activeChores={activeChores} busy={busy} save={save} />
      {editTarget && (
        <m3e-dialog open dismissible close-label="Close chore dialog" onclosed={() => setEditTarget(null)} aria-label="Edit chore assignee">
          <h2 slot="header">Reassign “{editTarget.title}”</h2>
          <div className="skel-stack">
            <small className="num">Due {friendlyDate(editTarget.due)} · {ROTATION_LABELS[editTarget.days] || editTarget.days + "d"}</small>
            <M3eSelect
              label="Assign to"
              value={editAssignee}
              options={flat.members.map((m) => ({ value: m.uid, label: m.name }))}
              onChange={setEditAssignee}
            />
          </div>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button
              disabled={busy || editAssignee === editTarget.uid}
              icon="check"
              onClick={() => save("chores", { uid: editAssignee }, editTarget._id, () => setEditTarget(null), "PATCH")}
            >
              Save assignee
            </Button>
          </div>
        </m3e-dialog>
      )}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={'Delete "' + (deleteTarget?.title || "chore") + '"?'}
        body="Removes the chore and stops its rotation."
        confirmLabel="Delete chore"
        destructive
        busy={busy}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) save("chores", undefined, deleteTarget._id, undefined, "DELETE"); }}
      />
    </div>
  );
}
