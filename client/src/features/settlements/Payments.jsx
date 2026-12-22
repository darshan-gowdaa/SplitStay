import { useMemo, useState } from "react";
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
import { ProofPicker } from "./ProofPicker.jsx";
import { copyText, paise, rupees, whatsappUrl } from "../../lib/format.js";

export function Payments({ flat, path, user, name, save, busy, amount }) {
  const [review, setReview] = useState(null);
  const [upiTransfer, setUpiTransfer] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState(null);
  const [attachTarget, setAttachTarget] = useState(null);
  const [attachProof, setAttachProof] = useState(null);
  const [viewProof, setViewProof] = useState(null);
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
    setUtr("");
    setProof(null);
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
    const cleanUtr = utr.trim().toUpperCase();
    if (cleanUtr && !/^[A-Z0-9]{6,32}$/.test(cleanUtr)) {
      setAmountError("UTR must be 6–32 letters or digits");
      return;
    }
    save("payments", {
      receiver: p.receiver,
      total: val,
      ...(cleanUtr ? { utr: cleanUtr } : {}),
      ...(proof
        ? { proof: { mimeType: proof.mimeType, base64: proof.base64 } }
        : {}),
    });
    setReview(null);
  }

  const upiReceiver = upiTransfer
    ? flat.members.find((m) => m.uid === upiTransfer.receiver)
    : null;

  // Compute raw unsimplified pairwise IOU count to show graph simplification savings
  const rawEdgesCount = useMemo(() => {
    const rawEdges = new Set();
    for (const e of flat.expenses || []) {
      for (const part of e.parts || []) {
        if (part.id !== e.payer && part.amount > 0) {
          rawEdges.add([part.id, e.payer].sort().join("/"));
        }
      }
    }
    return rawEdges.size;
  }, [flat.expenses]);
  const savedTransfers = Math.max(0, rawEdgesCount - flat.transfers.length);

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
        {savedTransfers > 0 && (
          <div className="split-preview num">
            Debt simplifier collapsed {rawEdgesCount} pairwise IOUs into{" "}
            {flat.transfers.length} transfer{flat.transfers.length === 1 ? "" : "s"}{" "}
            ({savedTransfers} fewer payment{savedTransfers === 1 ? "" : "s"} needed).
          </div>
        )}
        {!flat.transfers.length && <Empty>All settled</Empty>}
        {flat.transfers.length > 0 && (
          <m3e-list variant="segmented" className="seg-list">
            {flat.transfers.map((t) => {
              const waiting = flat.pendingPairs.includes(
                t.payer + "/" + t.receiver,
              );
              return (
                <m3e-list-item key={t.payer + t.receiver}>
                  <Avatar slot="leading" name={name(t.payer)} />
                  <b className="item-title">{name(t.payer)}</b>
                  <span slot="supporting-text">
                    {waiting ? (
                      <span className="inline-status">
                        <Icon name="schedule" />
                        <span>to {name(t.receiver)} · Pending</span>
                      </span>
                    ) : t.payer === user.id ? (
                      <>
                        <small>to {name(t.receiver)}</small>
                        <div className="choices seg-actions">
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
                      </>
                    ) : t.receiver === user.id ? (
                      <>
                        <small>to you</small>
                        <div className="choices seg-actions">
                        <m3e-button
                          variant="outlined"
                          href={whatsappUrl(
                            `Hey ${name(t.payer)}, friendly reminder from ${flat.name} on SplitStay: ${rupees(t.total)} is due whenever you get a chance${flat.members.find((m) => m.uid === user.id)?.upiId ? ` (UPI: ${flat.members.find((m) => m.uid === user.id).upiId})` : ""}. Thanks!`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Icon slot="icon" name="notifications_active" />
                          Remind on WhatsApp
                        </m3e-button>
                        </div>
                      </>
                    ) : (
                      "to " + name(t.receiver)
                    )}
                  </span>
                  <b slot="trailing" className="num">
                    {amount(t.total)}
                  </b>
                </m3e-list-item>
              );
            })}
          </m3e-list>
        )}
      </Card>
      <Card>
        <h2>Payment history</h2>
        {!flat.payments.length && (
          <Empty icon="payments">No payments recorded yet.</Empty>
        )}
        {flat.payments.length > 0 && (
          <m3e-list variant="segmented" className="seg-list">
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
                <m3e-list-item key={p._id}>
                  <Avatar slot="leading" name={name(p.payer)} />
                  <span className="actions">
                    <b>
                      {name(p.payer)} to {name(p.receiver)}
                    </b>
                    <StatusBadge tone={tone} icon={icon}>
                      {label}
                    </StatusBadge>
                  </span>
                  <span slot="supporting-text" className="seg-support">
                    <small className="status">
                      {notes[p.status] ||
                        "Waiting for " +
                          name(p.receiver) +
                          ". Balances have not changed."}
                    </small>
                    {(p.utr || p.hasProof) && (
                      <div className="choices">
                        {p.utr && (
                          <StatusBadge tone="neutral" icon="tag">
                            UTR: {p.utr}
                          </StatusBadge>
                        )}
                        {p.hasProof && (
                          <Button
                            variant="outlined"
                            icon="image"
                            onClick={() => setViewProof(p)}
                          >
                            View screenshot
                          </Button>
                        )}
                      </div>
                    )}
                    {p.receiver === user.id && p.status === "pending" && (
                      <div className="choices seg-actions">
                        <Button
                          disabled={busy}
                          icon="check"
                          onClick={() =>
                            setReview({ payment: p, status: "confirmed" })
                          }
                        >
                          Confirm
                        </Button>
                        <Button
                          variant="outlined"
                          disabled={busy}
                          icon="close"
                          onClick={() =>
                            setReview({ payment: p, status: "rejected" })
                          }
                        >
                          Reject
                        </Button>
                      </div>
                    )}
                    {p.payer === user.id && p.status === "pending" && (
                      <div className="choices">
                        <Button
                          variant="tonal"
                          icon="add_photo_alternate"
                          disabled={busy}
                          onClick={() => {
                            setAttachProof(null);
                            setAttachTarget(p);
                          }}
                        >
                          {p.hasProof ? "Replace screenshot" : "Attach screenshot"}
                        </Button>
                        <Button
                          variant="text"
                          disabled={busy}
                          onClick={() => setCancelTarget(p)}
                        >
                          Cancel pending record
                        </Button>
                      </div>
                    )}
                  </span>
                  <b slot="trailing" className="num">
                    {amount(p.total)}
                  </b>
                </m3e-list-item>
              );
            })}
          </m3e-list>
        )}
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
        onMarkPaid={(receiver, total, extra) =>
          save("payments", {
            receiver,
            total,
            ...(extra?.utr ? { utr: extra.utr } : {}),
            ...(extra?.proof ? { proof: extra.proof } : {}),
          })
        }
      />
      {viewProof && (
        <m3e-dialog
          open
          dismissible
          close-label="Close screenshot"
          onclosed={() => setViewProof(null)}
          aria-label="Payment screenshot proof"
        >
          <h2 slot="header">Payment proof · {amount(viewProof.total)}</h2>
          <div className="upi-sheet">
            <small>
              {name(viewProof.payer)} to {name(viewProof.receiver)}
              {viewProof.utr ? " · UTR: " + viewProof.utr : ""}
            </small>
            <img
              src={"/api/" + path + "/settlements/" + viewProof._id + "/proof"}
              alt={"Payment screenshot from " + name(viewProof.payer)}
              className="proof-full"
            />
            <CalloutBanner variant="secondary" icon="info">
              Verify this transfer directly in your bank or UPI app before confirming.
            </CalloutBanner>
          </div>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={() => setViewProof(null)}>
              Close
            </Button>
          </div>
        </m3e-dialog>
      )}
      {attachTarget && (
        <m3e-dialog
          open
          dismissible
          close-label="Close attach dialog"
          onclosed={() => setAttachTarget(null)}
          aria-label="Attach UPI screenshot"
        >
          <h2 slot="header">Attach payment screenshot</h2>
          <div className="upi-sheet">
            <small>
              {name(attachTarget.payer)} to {name(attachTarget.receiver)} ·{" "}
              {amount(attachTarget.total)}
            </small>
            <ProofPicker
              proof={attachProof}
              onChange={setAttachProof}
              disabled={busy}
            />
          </div>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={() => setAttachTarget(null)}>
              Cancel
            </Button>
            <Button
              disabled={busy || !attachProof}
              icon="upload"
              onClick={() => {
                save(
                  "payments",
                  {
                    proof: {
                      mimeType: attachProof.mimeType,
                      base64: attachProof.base64,
                    },
                  },
                  attachTarget._id + "/proof",
                  () => setAttachTarget(null),
                  "POST",
                );
              }}
            >
              Save screenshot
            </Button>
          </div>
        </m3e-dialog>
      )}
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
              <Field>
                UTR / UPI Ref No. (optional)
                <input
                  value={utr}
                  maxLength={32}
                  onChange={(e) => setUtr(e.target.value.toUpperCase())}
                  placeholder="e.g. 435612345678"
                  className="num"
                />
              </Field>
              <ProofPicker proof={proof} onChange={setProof} disabled={busy} />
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
