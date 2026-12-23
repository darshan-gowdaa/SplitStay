import { useState } from "react";
import { Button, Field } from "../../design-system/components/Button.jsx";

export function DiscussionForm({ expenseId, disputed, canResolve, save, busy }) {
  const [message, setMessage] = useState("");
  function send(resolve) {
    const trimmed = message.trim();
    if (!trimmed) return;
    save("discussion", { message: trimmed, resolve }, expenseId, () => setMessage(""));
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(false); }}>
      <Field>
        Comment
        <input
          required
          maxLength="80"
          placeholder="Add a note about this bill"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </Field>
      <div className="action-row">
        <Button type="submit" disabled={busy || !message.trim()}>
          {disputed ? "Reply" : "Open dispute"}
        </Button>
        {disputed && canResolve && (
          <Button type="button" variant="tonal" disabled={busy || !message.trim()} onClick={() => send(true)}>
            Resolve with comment
          </Button>
        )}
      </div>
    </form>
  );
}
