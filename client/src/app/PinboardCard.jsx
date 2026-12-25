import { useState } from "react";
import {
  Action,
  Button,
  Card,
  Empty,
  Field,
  Icon,
  StatusInline,
} from "../design-system/components/Button.jsx";

export function PinboardCard({ flat, userId, admin, busy, save }) {
  const [noteDraft, setNoteDraft] = useState("");
  return (
    <Card className="work-card flat-pinboard-card">
      <div className="line card-head">
        <div>
          <h2>House pinboard</h2>
          <small>Wi-Fi hints, landlord info, guest dates & flat reminders</small>
        </div>
        <span className="ledger-row-icon">
          <Icon name="push_pin" />
        </span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const clean = noteDraft.trim();
          if (!clean) return;
          save(
            "notes",
            { text: clean, pinned: !(flat.notes || []).some((n) => n.pinned) },
            null,
            () => setNoteDraft(""),
          );
        }}
      >
        <div className="inline-form">
          <Field>
            Post a note for flatmates
            <input
              maxLength="240"
              placeholder="e.g. Gas cylinder delivery tomorrow 10 AM"
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
            />
          </Field>
          <Button icon="add" disabled={busy || !noteDraft.trim()}>Post</Button>
        </div>
      </form>
      {!(flat.notes || []).length ? (
        <Empty icon="sticky_note_2">No notices yet</Empty>
      ) : (
        <div className="ledger-list">
          {flat.notes.map((n) => (
            <div className="ledger-row" key={n._id} data-optimistic={n.isOptimistic ? "true" : undefined}>
              <span className="ledger-row-icon icon-subtle">
                <Icon name={n.pinned ? "push_pin" : "sticky_note_2"} filled={Boolean(n.pinned)} />
              </span>
              <div className="ledger-row-main">
                <span className="note-text">{n.text}</span>
                <div className="meta-row">
                  <span className="meta-item">{n.author}</span>
                  {n.pinned && (
                    <span className="meta-item">
                      <StatusInline tone="pos">Pinned to Home</StatusInline>
                    </span>
                  )}
                </div>
              </div>
              <div className="ledger-row-end actions">
                <Action
                  icon="push_pin"
                  label={n.pinned ? "Unpin note" : "Pin note"}
                  disabled={busy}
                  onClick={() => save("notes", { pinned: !n.pinned }, n._id, undefined, "PATCH")}
                />
                {(admin || n.uid === userId) && (
                  <Action
                    icon="delete"
                    label="Delete note"
                    disabled={busy}
                    onClick={() => save("notes", undefined, n._id, undefined, "DELETE")}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
