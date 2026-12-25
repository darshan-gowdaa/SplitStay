import { useState } from "react";
import { Avatar, Button, Card, Field } from "../../design-system/components/Button.jsx";
import { M3eSelect } from "../../design-system/components/Controls.jsx";
import { today } from "../../lib/format.js";

function offsetIso(baseIso, days) {
  const ms = Date.parse(baseIso + "T12:00:00Z");
  return new Date(ms + days * 86400000).toISOString().slice(0, 10);
}

export function ChoreForm({ flat, user, activeChores, busy, save }) {
  const now = today();
  const [assignee, setAssignee] = useState(user.id);
  const [rotation, setRotation] = useState("7");
  const [due, setDue] = useState(now);
  const maxLoad = Math.max(
    1,
    ...flat.members.map((m) => activeChores.filter((c) => c.uid === m.uid).length),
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

  return (
    <div className="side-stack chore-sidebar">
      <Card className="work-card chore-create" id="new-chore">
        <div className="line">
          <h2>New chore</h2>
          <Button type="button" variant="text" icon="balance" onClick={suggestFairest}>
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
              { title: data.title, due: due || today(), uid: assignee, days: Number(rotation) },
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
            <input name="title" required maxLength="80" placeholder="e.g. Clean kitchen" />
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
              <input type="date" required name="due" value={due} onChange={(e) => setDue(e.target.value)} />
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
          <Button icon="add" disabled={busy}>Assign chore</Button>
        </form>
      </Card>
      {activeChores.length > 0 && (
        <Card className="work-card chore-workload">
          <div>
            <h2>Workload balance</h2>
            <small>Active chores per flatmate</small>
          </div>
          <div className="ledger-list grouped-rows">
            {flat.members.map((m) => {
              const count = activeChores.filter((c) => c.uid === m.uid).length;
              return (
                <div className="ledger-row-stack" key={m.uid}>
                  <div className="ledger-row-head">
                    <Avatar name={m.name} size={32} />
                    <div className="row-main"><b>{m.name}</b></div>
                    <small className="num">{count} active</small>
                  </div>
                  <m3e-linear-progress-indicator aria-label={m.name + " active chores"} value={(100 * count) / maxLoad} />
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
