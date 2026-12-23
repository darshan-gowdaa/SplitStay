import {
  Button,
  CalloutBanner,
  Field,
} from "../../design-system/components/Button.jsx";
import { ProofPicker } from "./ProofPicker.jsx";

export function PaymentDialogs({
  path,
  name,
  busy,
  amount,
  copiedKey,
  onCopyWithKey,
  viewProof,
  onCloseViewProof,
  attachTarget,
  attachProof,
  onAttachProofChange,
  onSaveAttach,
  onCloseAttach,
  review,
  customAmount,
  onAmountChange,
  utr,
  onUtrChange,
  proof,
  onProofChange,
  amountError,
  onSubmitReview,
  onCloseReview,
}) {
  return (
    <>
      {viewProof && (
        <m3e-dialog open dismissible close-label="Close screenshot" onclosed={onCloseViewProof} aria-label="Payment screenshot proof">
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
                  icon={copiedKey === "dlg-utr-" + viewProof._id ? "check" : "content_copy"}
                  onClick={() => onCopyWithKey(viewProof.utr, "dlg-utr-" + viewProof._id)}
                >
                  {copiedKey === "dlg-utr-" + viewProof._id ? "Copied" : "Copy UTR"}
                </Button>
              )}
            </div>
            <img src={"/api/" + path + "/settlements/" + viewProof._id + "/proof"} alt={"Payment screenshot from " + name(viewProof.payer)} className="proof-full" />
            <CalloutBanner variant="secondary" icon="info">
              Verify this transfer directly in your bank or UPI app before confirming.
            </CalloutBanner>
          </div>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={onCloseViewProof}>Close</Button>
          </div>
        </m3e-dialog>
      )}
      {attachTarget && (
        <m3e-dialog open dismissible close-label="Close attach dialog" onclosed={onCloseAttach} aria-label="Attach UPI screenshot">
          <h2 slot="header">Attach payment screenshot</h2>
          <div className="upi-sheet">
            <small className="num">
              {name(attachTarget.payer)} to {name(attachTarget.receiver)} · {amount(attachTarget.total)}
            </small>
            <ProofPicker proof={attachProof} onChange={onAttachProofChange} disabled={busy} />
          </div>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={onCloseAttach}>Cancel</Button>
            <Button disabled={busy || !attachProof} icon="upload" onClick={onSaveAttach}>
              Save screenshot
            </Button>
          </div>
        </m3e-dialog>
      )}
      {review && (
        <m3e-dialog open dismissible close-label="Close dialog" onclosed={onCloseReview} aria-label="Review payment">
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
                <input inputMode="decimal" value={customAmount} onChange={(e) => onAmountChange(e.target.value)} />
              </Field>
              <Field>
                UTR / UPI Ref No. (optional)
                <input value={utr} maxLength={32} onChange={(e) => onUtrChange(e.target.value.toUpperCase())} placeholder="e.g. 435612345678" className="num" />
              </Field>
              <ProofPicker proof={proof} onChange={onProofChange} disabled={busy} />
              {amountError && <div role="alert" className="inline-error">{amountError}</div>}
            </>
          )}
          <p>{name(review.payment.payer)} to {name(review.payment.receiver)}</p>
          <p>
            {review.status === "confirmed"
              ? "Check your bank or cash first. Confirming updates everyone’s balances."
              : review.status
                ? "This record will be marked rejected. Balances stay the same."
                : "SplitStay records payments made outside the app (UPI, bank, or cash). Partial payments are supported."}
          </p>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={onCloseReview}>Cancel</Button>
            <Button disabled={busy} onClick={onSubmitReview}>
              {review.status === "confirmed" ? "I received it" : review.status ? "Reject record" : "Record payment"}
            </Button>
          </div>
        </m3e-dialog>
      )}
    </>
  );
}
