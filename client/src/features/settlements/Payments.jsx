import { useState } from "react";
import {
  Button,
  Card,
  Avatar,
  Empty,
  Icon,
} from "../../design-system/components/Button.jsx";
import { rupees } from "../../lib/format.js";

export function Payments({ flat, user, name, save, busy }) {
  const [review, set] = useState(null);
  const notes = {
    confirmed: "Receiver confirmed. Included in balances.",
    rejected:
      "Receiver declined. Check the amount together before recording again.",
  };
  function submit() {
    const { payment: p, status } = review;
    if (status) save("payments", { status }, p._id);
    else save("payments", { receiver: p.receiver, total: p.total });
    set(null);
  }
  return (
    <div className="grid">
      <Card>
        <h2>Suggested transfers</h2>
        <small>
          Pay outside SplitStay. Record it here once, then wait for the receiver
          to confirm.
        </small>
        {!flat.transfers.length && <Empty>All settled</Empty>}
        {flat.transfers.map((t) => {
          const waiting = flat.pendingPairs.includes(
            t.payer + "/" + t.receiver,
          );
          return (
            <div className="task" key={t.payer + t.receiver}>
              <div className="row">
                <Avatar name={name(t.payer)} />
                <div>
                  <b>{name(t.payer)}</b>
                  <small>owes {name(t.receiver)}</small>
                </div>
                <b>{rupees(t.total)}</b>
              </div>
              {waiting ? (
                <small className="actions">
                  <Icon name="schedule" />
                  Awaiting {name(t.receiver)}’s review
                </small>
              ) : (
                t.payer === user.id && (
                  <Button disabled={busy} onClick={() => set({ payment: t })}>
                    Record payment
                  </Button>
                )
              )}
            </div>
          );
        })}
      </Card>
      <Card>
        <h2>Payment history</h2>
        {!flat.payments.length && (
          <Empty icon="payments">No payments recorded yet.</Empty>
        )}
        {flat.payments.map((p) => (
          <div className="task" key={p._id}>
            <div className="row">
              <Avatar name={name(p.payer)} />
              <div>
                <b>
                  {name(p.payer)} to {name(p.receiver)}
                </b>
                <small className={p.status}>{p.status}</small>
              </div>
              <b>{rupees(p.total)}</b>
            </div>
            <small className="status">
              <Icon
                name={
                  p.status === "pending"
                    ? "schedule"
                    : p.status === "confirmed"
                      ? "check_circle"
                      : "cancel"
                }
              />
              {notes[p.status] ||
                "Waiting for " +
                  name(p.receiver) +
                  ". Balances have not changed."}
            </small>
            {p.receiver === user.id && p.status === "pending" && (
              <article>
                {["confirmed", "rejected"].map((status) => (
                  <Button
                    key={status}
                    variant={status === "confirmed" ? "filled" : "outlined"}
                    disabled={busy}
                    onClick={() => set({ payment: p, status })}
                  >
                    {status === "confirmed" ? "Confirm" : "Reject"}
                  </Button>
                ))}
              </article>
            )}
          </div>
        ))}
      </Card>
      {review && (
        <m3e-dialog
          open
          dismissible
          onclosed={() => set(null)}
          aria-label="Review payment"
        >
          <h2 slot="header">
            {review.status === "confirmed"
              ? "Received this amount?"
              : review.status
                ? "Reject this record?"
                : "Already paid?"}
          </h2>
          <p className="total">{rupees(review.payment.total)}</p>
          <p>
            {name(review.payment.payer)} to {name(review.payment.receiver)}
          </p>
          <p>
            {review.status === "confirmed"
              ? "Check your bank or cash first. Confirming updates everyone’s balances."
              : review.status
                ? "This record will be marked rejected. Balances stay the same."
                : "This only records a payment. SplitStay does not transfer money."}
          </p>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={() => set(null)}>
              Cancel
            </Button>
            <Button disabled={busy} onClick={submit}>
              {review.status === "confirmed"
                ? "I received it"
                : review.status
                  ? "Reject record"
                  : "I already paid"}
            </Button>
          </div>
        </m3e-dialog>
      )}
    </div>
  );
}
