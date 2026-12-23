import { useCopy } from "../../design-system/components/Feedback.jsx";
import { useMemo, useState } from "react";
import {
  Action,
  Avatar,
  Brand,
  Button,
  CalloutBanner,
  Card,
  ConfirmDialog,
  Empty,
  Field,
  Icon,
  StatusBadge,
} from "../../design-system/components/Button.jsx";
import { UpiSheet } from "./UpiSheet.jsx";
import { ProofPicker } from "./ProofPicker.jsx";
import { paise, rupees, whatsappUrl } from "../../lib/format.js";

export function Payments({
  reviewId,
  flat,
  path,
  user,
  name,
  save,
  busy,
  amount,
}) {
  const copyText = useCopy();
  const target = flat.payments.find(
    (p) =>
      p._id === reviewId && p.receiver === user.id && p.status === "pending",
  );
  const history = target
    ? [target, ...flat.payments.filter((p) => p !== target)]
    : flat.payments;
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
  const [copiedKey, setCopiedKey] = useState("");

  function copyWithKey(text, key) {
    copyText(text, (ok) => setCopiedKey(ok ? key : ""));
  }

  function shareReceipt(p) {
    const text = `SplitStay receipt (${flat.name}): ${name(p.payer)} → ${name(p.receiver)} ${rupees(p.total)} · ${p.status}${p.utr ? ` · UTR ${p.utr}` : ""}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({ title: "SplitStay receipt", text }).catch(() => {
        copyWithKey(text, "receipt-" + p._id);
      });
      return;
    }
    copyWithKey(text, "receipt-" + p._id);
  }

  function copyTransfers() {
    const text = flat.transfers.length
      ? [
          `SplitStay — ${flat.name} suggested transfers:`,
          ...flat.transfers.map(
            (t) =>
              `• ${name(t.payer)} → ${name(t.receiver)}: ${rupees(t.total)}`,
          ),
        ].join("\n")
      : `SplitStay — ${flat.name}: Everyone is all settled`;
    copyText(text, setCopied);
  }

  const notes = {
    confirmed: "Receiver confirmed · included in balances",
    rejected: "Receiver declined · confirm amount before recording again",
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
      save("payments", { status }, p._id, () => setReview(null));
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
    }, undefined, () => setReview(null));
  }

  const upiReceiver = upiTransfer
    ? flat.members.find((m) => m.uid === upiTransfer.receiver)
    : null;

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
  const myUpiId = flat.members.find((m) => m.uid === user.id)?.upiId || "";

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
            {copied ? "Copied" : "Copy list"}
          </Button>
        </div>
        <CalloutBanner variant="secondary" icon="info">
          Records payments made outside the app (UPI, bank, cash)
          {savedTransfers > 0
            ? ` · ${rawEdgesCount} IOUs simplified to ${flat.transfers.length}`
            : ""}
        </CalloutBanner>
        {!flat.transfers.length && <Empty>All settled</Empty>}
        {flat.transfers.length > 0 && (
          <div className="ledger-list">
            {flat.transfers.map((t) => {
              const waiting = flat.pendingPairs.includes(
                t.payer + "/" + t.receiver,
              );
              const receiverMember = flat.members.find(
                (m) => m.uid === t.receiver,
              );
              const receiverUpi = receiverMember?.upiId || "";
              const upiKey = "upi-" + t.payer + "-" + t.receiver;
              return (
                <div className="ledger-row-stack" key={t.payer + t.receiver}>
                  <div className="ledger-row-head">
                    <Avatar name={name(t.payer)} size={36} />
                    <div className="row-main">
                      <b>{name(t.payer)}</b>
                      {waiting ? (
                        <small className="inline-status status-inline warn">
                          <Icon name="schedule" />
                          <span>to {name(t.receiver)} · Pending</span>
                        </small>
                      ) : (
                        <small>
                          to {t.receiver === user.id ? "you" : name(t.receiver)}
                        </small>
                      )}
                    </div>
                    <b className="num">{amount(t.total)}</b>
                  </div>
                  {!waiting && t.payer === user.id && (
                    <div className="action-row">
                      <Button
                        disabled={busy}

                        onClick={() => setUpiTransfer(t)}
                      >
                        <Brand slot="icon" name="upi" />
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
                      {receiverUpi && (
                        <Button
                          variant="text"
                          icon={copiedKey === upiKey ? "check" : "content_copy"}
                          onClick={() => copyWithKey(receiverUpi, upiKey)}
                        >
                          {copiedKey === upiKey ? "UPI copied" : "Copy UPI ID"}
                        </Button>
                      )}
                    </div>
                  )}
                  {!waiting && t.receiver === user.id && (
                    <div className="action-row">
                      <m3e-button
                        variant="outlined"
                        href={whatsappUrl(
                          `Hi ${name(t.payer)}, reminder from ${flat.name} on SplitStay: ${rupees(t.total)} is pending${myUpiId ? ` (UPI: ${myUpiId})` : ""}.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Brand slot="icon" name="whatsapp" />
                        Open WhatsApp
                      </m3e-button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
      <Card className={target ? "review-first" : ""}>
        <h2>Payment history</h2>
        {!flat.payments.length && (
          <Empty icon="payments">No payments recorded yet</Empty>
        )}
        {flat.payments.length > 0 && (
          <div className="ledger-list">
            {history.map((p) => {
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
              const utrKey = "utr-" + p._id;
              const receiptKey = "receipt-" + p._id;
              return (
                <div
                  className="ledger-row-stack"
                  key={p._id}
                  data-review={p === target}
                >
                  <div className="ledger-row-head">
                    <Avatar name={name(p.payer)} size={36} />
                    <div className="row-main">
                      <b>
                        {name(p.payer)} to {name(p.receiver)}
                      </b>
                      <small className="meta-row">
                        <span className="meta-item">
                          {notes[p.status] ||
                            "Waiting for " + name(p.receiver) + " to confirm"}
                        </span>
                      </small>
                    </div>
                    <b className="num">{amount(p.total)}</b>
                  </div>
                  <div className="meta-row">
                    <StatusBadge tone={tone} icon={icon}>
                      {label}
                    </StatusBadge>
                    {p.utr && (
                      <span className="utr-chip-row">
                        <StatusBadge tone="neutral" icon="tag">
                          <span className="num">UTR: {p.utr}</span>
                        </StatusBadge>
                        <Action
                          type="button"
                          icon={copiedKey === utrKey ? "check" : "content_copy"}
                          label={
                            copiedKey === utrKey ? "UTR copied" : "Copy UTR"
                          }
                          onClick={() => copyWithKey(p.utr, utrKey)}
                        />
                      </span>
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
                  <div className="action-row">
                    {p.receiver === user.id && p.status === "pending" && (
                      <>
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
                      </>
                    )}
                    {p.payer === user.id && p.status === "pending" && (
                      <>
                        <Button
                          variant="tonal"
                          icon="add_photo_alternate"
                          disabled={busy}
                          onClick={() => {
                            setAttachProof(null);
                            setAttachTarget(p);
                          }}
                        >
                          {p.hasProof
                            ? "Replace screenshot"
                            : "Attach screenshot"}
                        </Button>
                        <Button
                          variant="text"
                          disabled={busy}
                          onClick={() => setCancelTarget(p)}
                        >
                          Cancel record
                        </Button>
                      </>
                    )}
                    <Button
                      variant="text"
                      icon={copiedKey === receiptKey ? "check" : "share"}
                      onClick={() => shareReceipt(p)}
                    >
                      {copiedKey === receiptKey ? "Copied" : "Receipt share"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
      <UpiSheet
        key={
          upiTransfer
            ? upiTransfer.payer +
              "/" +
              upiTransfer.receiver +
              "/" +
              upiTransfer.total
            : "closed"
        }
        open={Boolean(upiTransfer)}
        demo={user.demo}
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
          }, undefined, () => setUpiTransfer(null))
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
            <div className="line">
              <small className="num">
                {name(viewProof.payer)} to {name(viewProof.receiver)}
                {viewProof.utr ? " · UTR: " + viewProof.utr : ""}
              </small>
              {viewProof.utr && (
                <Button
                  variant="text"
                  icon={
                    copiedKey === "dlg-utr-" + viewProof._id
                      ? "check"
                      : "content_copy"
                  }
                  onClick={() =>
                    copyWithKey(viewProof.utr, "dlg-utr-" + viewProof._id)
                  }
                >
                  {copiedKey === "dlg-utr-" + viewProof._id
                    ? "Copied"
                    : "Copy UTR"}
                </Button>
              )}
            </div>
            <img
              src={"/api/" + path + "/settlements/" + viewProof._id + "/proof"}
              alt={"Payment screenshot from " + name(viewProof.payer)}
              className="proof-full"
            />
            <CalloutBanner variant="secondary" icon="info">
              Verify this transfer directly in your bank or UPI app before
              confirming.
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
            <small className="num">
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
        body="Removes your unconfirmed payment record so you can enter the correct amount."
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
