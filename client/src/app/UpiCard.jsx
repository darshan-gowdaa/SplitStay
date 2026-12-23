import { useState } from "react";
import { Brand, Button, Card, Field } from "../design-system/components/Button.jsx";

export function UpiCard({ currentMember, userId, busy, save, copyText }) {
  const [upiDraft, setUpiDraft] = useState("");
  const [upiEditing, setUpiEditing] = useState(false);
  const [upiCopied, setUpiCopied] = useState(false);
  return (
    <Card>
      <div className="line card-head">
        <div>
          <h2>My UPI ID</h2>
          <small>
            Shown when flatmates tap Pay via UPI so they get your QR code & app links
          </small>
        </div>
        <span className="ledger-row-icon">
          <Brand name="upi" />
        </span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save("members", { upiId: upiDraft.trim() }, userId, () => setUpiEditing(false), "PATCH");
        }}
      >
        <div className="inline-form">
          <Field>
            UPI ID (optional)
            <input
              name="upiId"
              placeholder="name@okhdfcbank"
              maxLength="120"
              value={upiEditing ? upiDraft : currentMember?.upiId || ""}
              onFocus={() => {
                if (!upiEditing) {
                  setUpiDraft(currentMember?.upiId || "");
                  setUpiEditing(true);
                }
              }}
              onChange={(e) => {
                setUpiEditing(true);
                setUpiDraft(e.target.value);
              }}
            />
          </Field>
          <div className="action-row">
            <Button icon="save" disabled={busy}>Save UPI</Button>
            {currentMember?.upiId && (
              <Button
                variant="outlined"
                icon={upiCopied ? "check" : "content_copy"}
                onClick={() => copyText(currentMember.upiId, setUpiCopied)}
              >
                {upiCopied ? "Copied" : "Copy UPI ID"}
              </Button>
            )}
          </div>
        </div>
      </form>
    </Card>
  );
}
