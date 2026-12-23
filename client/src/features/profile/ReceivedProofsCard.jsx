import {
  Action,
  Avatar,
  Button,
  CalloutBanner,
  Card,
  Empty,
  ListSkeleton,
} from "../../design-system/components/Button.jsx";
import { friendlyDate } from "../../lib/format.js";

function formatProofDate(value) {
  if (!value) return "";
  const raw = String(value);
  const isoDay = raw.slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(isoDay)) return friendlyDate(isoDay);
  const ms = Date.parse(raw);
  if (Number.isFinite(ms)) {
    return new Date(ms).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  }
  return raw;
}

function proofStatusMeta(status) {
  if (status === "confirmed") return { tone: "pos", label: "Confirmed" };
  if (status === "rejected") return { tone: "neg", label: "Rejected" };
  return { tone: "warn", label: "Pending" };
}

export function ReceivedProofsCard({ proofsQuery, amount, onView }) {
  const items = proofsQuery.data?.items || [];
  return (
    <Card className="profile-card">
      <div className="line card-head">
        <div>
          <h2>Received payment screenshots</h2>
          <small>
            Payment screenshots sent to you across all flats
            {!proofsQuery.isPending && items.length > 0 && (
              <span className="num"> · {items.length}</span>
            )}
          </small>
        </div>
        <Action
          icon="refresh"
          label="Refresh received proofs"
          disabled={proofsQuery.isFetching}
          onClick={() => proofsQuery.refetch()}
        />
      </div>

      {proofsQuery.isPending && <ListSkeleton rows={3} />}

      {proofsQuery.isError && (
        <CalloutBanner
          variant="error"
          icon="error"
          label="Received proofs error"
          action={
            <Button variant="tonal" onClick={() => proofsQuery.refetch()}>
              Retry proofs
            </Button>
          }
        >
          {proofsQuery.error?.message ||
            "Could not load received payment screenshots"}
        </CalloutBanner>
      )}

      {!proofsQuery.isPending && !proofsQuery.isError && !items.length && (
        <Empty icon="receipt_long">No payment proofs received yet</Empty>
      )}

      {!proofsQuery.isPending && !proofsQuery.isError && items.length > 0 && (
        <div className="ledger-list">
          {items.map((item) => {
            const meta = proofStatusMeta(item.status);
            const dateLabel = formatProofDate(item.at);
            return (
              <div className="ledger-row" key={item.paymentId}>
                <Avatar name={item.payerName} size={36} />
                <div className="row-main">
                  <div className="meta-row">
                    <b>{item.payerName}</b>
                    <span className={"status-inline " + meta.tone}>
                      <span className="status-dot" aria-hidden="true" />
                      {meta.label}
                    </span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-item">{item.householdName}</span>
                    {dateLabel && (
                      <span className="meta-item num">{dateLabel}</span>
                    )}
                    {item.utr && (
                      <span className="meta-item num profile-upi-handle">
                        UTR {item.utr}
                      </span>
                    )}
                  </div>
                  <div className="seg-actions">
                    <Button
                      type="button"
                      variant="text"
                      icon="image"
                      onClick={() => onView(item)}
                    >
                      View screenshot
                    </Button>
                  </div>
                </div>
                <b className="row-amount num">{amount(item.total)}</b>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
