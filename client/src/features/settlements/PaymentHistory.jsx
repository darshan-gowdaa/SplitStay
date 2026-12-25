import { memo } from "react";
import {
  Action,
  Avatar,
  Button,
  Card,
  Empty,
  Icon,
  StatusBadge,
} from "../../design-system/components/Button.jsx";

const STATUS_NOTES = {
  confirmed: "Receiver confirmed · included in balances",
  rejected: "Receiver declined · confirm amount before recording again",
};

export const PaymentHistory = memo(function PaymentHistory({
  history,
  target,
  user,
  name,
  busy,
  amount,
  copiedKey,
  onCopyWithKey,
  onReview,
  onViewProof,
  onAttachProof,
  onCancel,
  onShareReceipt,
}) {
  return (
    <Card className={target ? "work-card payment-history-card review-first" : "work-card payment-history-card"}>
      <div className="work-heading-title">
        <span className="work-heading-icon"><Icon name="history" /></span>
        <h2>Payment history</h2>
      </div>
      {!history.length && <Empty icon="payments">No payments recorded yet</Empty>}
      {history.length > 0 && (
        <div className="ledger-list grouped-rows">
          {history.map((p) => {
            const tone =
              p.status === "confirmed" ? "pos" : p.status === "rejected" ? "neg" : "warn";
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
              <div className="ledger-row-stack" key={p._id} data-review={p === target}>
                <div className="ledger-row-head">
                  <Avatar name={name(p.payer)} size={36} />
                  <div className="row-main">
                    <b>
                      {name(p.payer)} to {name(p.receiver)}
                    </b>
                    <small className="meta-row">
                      <span className="meta-item">
                        {STATUS_NOTES[p.status] ||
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
                        label={copiedKey === utrKey ? "UTR copied" : "Copy UTR"}
                        onClick={() => onCopyWithKey(p.utr, utrKey)}
                      />
                    </span>
                  )}
                  {p.hasProof && (
                    <Button variant="outlined" icon="image" onClick={() => onViewProof(p)}>
                      View screenshot
                    </Button>
                  )}
                </div>
                <div className="action-row">
                  {p.receiver === user.id && p.status === "pending" && (
                    <>
                      <Button disabled={busy} icon="check" onClick={() => onReview({ payment: p, status: "confirmed" })}>
                        Confirm
                      </Button>
                      <Button variant="outlined" disabled={busy} icon="close" onClick={() => onReview({ payment: p, status: "rejected" })}>
                        Reject
                      </Button>
                    </>
                  )}
                  {p.payer === user.id && p.status === "pending" && (
                    <>
                      <Button variant="tonal" icon="add_photo_alternate" disabled={busy} onClick={() => onAttachProof(p)}>
                        {p.hasProof ? "Replace screenshot" : "Attach screenshot"}
                      </Button>
                      <Button variant="text" disabled={busy} onClick={() => onCancel(p)}>
                        Cancel record
                      </Button>
                    </>
                  )}
                  <Button
                    variant="text"
                    icon={copiedKey === receiptKey ? "check" : "share"}
                    onClick={() => onShareReceipt(p)}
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
  );
});
