import { useState } from "react";
import {
  Button,
  CalloutBanner,
  Card,
  Avatar,
  Empty,
  Field,
  Icon,
  StatusBadge,
  ConfirmDialog,
} from "../../design-system/components/Button.jsx";
import { UpiSheet } from "./UpiSheet.jsx";
import { copyText, paise, rupees } from "../../lib/format.js";

export function Payments({ flat, user, name, save, busy, amount }) {
  const [review, setReview] = useState(null);
  const [upiTransfer, setUpiTransfer] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [amountError, setAmountError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [copied, setCopied] = useState(false);

  function copyTransfers() {
    const text = flat.transfers.length
      ? [
          `SplitStay — ${flat.name} suggested transfers:`,
          ...flat.transfers.map(
            (t) => `• ${name(t.payer)} → ${name(t.receiver)}: ${rupees(t.total)}`,
          ),
        ].join("\n")
      : `SplitStay — ${flat.name}: Everyone is all settled!`;
    copyText(text, setCopied);
  }

  const notes = {
    confirmed: "Receiver confirmed. Included in balances.",
    rejected:
      "Receiver declined. Check the amount together before recording again.",
  };

  function openRecord(t) {
    setCustomAmount(String(t.total / 100));
    setAmountError("");
    setReview({ payment: t, status: null });
  }

  function submit() {
    const { payment: p, status } = review;
    if (status) {
      save("payments", { status }, p._id);
      setReview(null);
      return;
    }
    let val;
    try {
      val = paise(customAmount);
      if (val <= 0 || val > p.total)
        throw new Error("Enter an amount up to the suggested transfer");
    } catch (err) {
      setAmountError(err.message);
      return;
    }
    save("payments", { receiver: p.receiver, total: val });
    setReview(null);
  }

  const upiReceiver = upiTransfer
    ? flat.members.find((m) => m.uid === upiTransfer.receiver)
    : null;

  return (
    <div className="grid">
      <Card>
        <div className="line">
          <h2>Suggested transfers</h2>
          <Button
            variant="text"
            icon={copied ? "check" : "content_copy"}
            onClick={copyTransfers}
          >
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
        <CalloutBanner variant="secondary" icon="info">
          SplitStay records payments made outside the app. Pay via UPI or cash,
          then wait for the receiver to confirm.
        </CalloutBanner>
        {!flat.transfers.length && <Empty>All settled</Empty>}
        {flat.transfers.map((t) => {
          const waiting = flat.pendingPairs.includes(
            t.payer + "/" + t.receiver,
          );
          return (
            <div className="task" key={t.payer + t.receiver}>
              <div className="row">
                <Avatar name={name(t.payer)} />
                <div className="row-main">
                  <b>{name(t.payer)}</b>
                  <small>owes {name(t.receiver)}</small>
                </div>
                <b className="num">{amount(t.total)}</b>
              </div>
              {waiting ? (
                <small className="actions">
                  <Icon name="schedule" />
                  Awaiting {name(t.receiver)}’s review
                </small>
              ) : (
                t.payer === user.id && (
                  <div className="choices">
                    <Button
                      disabled={busy}
                      icon="qr_code_2"
                      onClick={() => setUpiTransfer(t)}
                    >
                      Pay via UPI
                    </Button>
                    <Button
                      variant="tonal"
                      disabled={busy}
                      icon="payments"
                      onClick={() => openRecord(t)}
                    >
                      Record payment
                    </Button>
                  </div>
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
        {flat.payments.map((p) => {
          const tone =
            p.status === "confirmed"
              ? "pos"
              : p.status === "rejected"
                ? "neg"
                : "warn";
          const icon =
            p.status === "confirmed"
              ? "check_circle"
              : p.status === "rejected"
                ? "cancel"
                : "schedule";
          const label =
            p.status === "confirmed"
              ? "Confirmed"
              : p.status === "rejected"
                ? "Rejected"
                : "Pending";
          return (
            <div className="task" key={p._id}>
              <div className="row">
                <Avatar name={name(p.payer)} />
                <div className="row-main">
                  <b>
                    {name(p.payer)} to {name(p.receiver)}
                  </b>
                  <StatusBadge tone={tone} icon={icon}>
                    {label}
                  </StatusBadge>
                </div>
                <b className="num">{amount(p.total)}</b>
              </div>
              <small className="status">
                {notes[p.status] ||
                  "Waiting for " +
                    name(p.receiver) +
                    ". Balances have not changed."}
              </small>
              {p.receiver === user.id && p.status === "pending" && (
                <div className="choices">
                  <Button
                    disabled={busy}
                    icon="check"
                    onClick={() => setReview({ payment: p, status: "confirmed" })}
                  >
                    Confirm
                  </Button>
                  <Button
                    variant="outlined"
                    disabled={busy}
                    icon="close"
                    onClick={() => setReview({ payment: p, status: "rejected" })}
                  >
                    Reject
                  </Button>
                </div>
              )}
              {p.payer === user.id && p.status === "pending" && (
                <Button
                  variant="text"
                  disabled={busy}
                  onClick={() => setCancelTarget(p)}
                >
                  Cancel pending record
                </Button>
              )}
            </div>
          );
        })}
      </Card>
      <UpiSheet
        key={
          upiTransfer
            ? upiTransfer.payer + "/" + upiTransfer.receiver + "/" + upiTransfer.total
            : "closed"
        }
        open={Boolean(upiTransfer)}
        transfer={upiTransfer}
        receiver={upiReceiver}
        flatName={flat.name}
        busy={busy}
        onClose={() => setUpiTransfer(null)}
        onMarkPaid={(receiver, total) =>
          save("payments", { receiver, total })
        }
      />
      {review && (
        <m3e-dialog
          open
          dismissible
          close-label="Close dialog"
          onclosed={() => setReview(null)}
          aria-label="Review payment"
        >
          <h2 slot="header">
            {review.status === "confirmed"
              ? "Received this amount?"
              : review.status
                ? "Reject this record?"
                : "Record external payment"}
          </h2>
          {review.status ? (
            <p className="total num">{amount(review.payment.total)}</p>
          ) : (
            <>
              <Field>
                Amount paid (₹)
                <input
                  inputMode="decimal"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setAmountError("");
                  }}
                />
              </Field>
              {amountError && (
                <div role="alert" className="inline-error">
                  {amountError}
                </div>
              )}
            </>
          )}
          <p>
            {name(review.payment.payer)} to {name(review.payment.receiver)}
          </p>
          <p>
            {review.status === "confirmed"
              ? "Check your bank or cash first. Confirming updates everyone’s balances."
              : review.status
                ? "This record will be marked rejected. Balances stay the same."
                : "SplitStay records payments made outside the app (UPI, bank, or cash). Partial payments are supported."}
          </p>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={() => setReview(null)}>
              Cancel
            </Button>
            <Button disabled={busy} onClick={submit}>
              {review.status === "confirmed"
                ? "I received it"
                : review.status
                  ? "Reject record"
                  : "Record payment"}
            </Button>
          </div>
        </m3e-dialog>
      )}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel pending payment?"
        body="This removes your unconfirmed payment record so you can enter the correct amount."
        confirmLabel="Cancel record"
        destructive
        busy={busy}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget)
            save("payments", undefined, cancelTarget._id, undefined, "DELETE");
        }}
      />
    </div>
  );
}
