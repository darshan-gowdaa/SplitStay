import { memo } from "react";
import {
  Avatar,
  Brand,
  Button,
  CalloutBanner,
  Card,
  Empty,
  Icon,
} from "../../design-system/components/Button.jsx";
import { rupees, whatsappUrl } from "../../lib/format.js";

export const TransferList = memo(function TransferList({
  flat,
  user,
  name,
  busy,
  amount,
  copied,
  copiedKey,
  savedTransfers,
  rawEdgesCount,
  myUpiId,
  onCopyTransfers,
  onCopyWithKey,
  onPayUpi,
  onRecord,
}) {
  return (
    <Card className="work-card transfer-card">
      <div className="line work-card-heading">
        <div className="work-heading-title">
          <span className="work-heading-icon"><Icon name="handshake" /></span>
          <h2>Suggested transfers</h2>
        </div>
        <Button
          variant="text"
          icon={copied ? "check" : "content_copy"}
          onClick={onCopyTransfers}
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
        <div className="ledger-list grouped-rows">
          {flat.transfers.map((t) => {
            const waiting = flat.pendingPairs.includes(
              t.payer + "/" + t.receiver,
            );
            const receiverMember = flat.members.find((m) => m.uid === t.receiver);
            const receiverUpi = receiverMember?.upiId || "";
            const upiKey = "upi-" + t.payer + "-" + t.receiver;
            return (
              <div className="ledger-row-stack transfer-row" key={t.payer + "/" + t.receiver}>
                <div className="ledger-row-head">
                  <span className="transfer-avatars" aria-hidden="true">
                    <Avatar name={name(t.payer)} size={30} />
                    <Avatar name={name(t.receiver)} size={30} />
                  </span>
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
                    <Button disabled={busy} onClick={() => onPayUpi(t)}>
                      <Brand slot="icon" name="upi" />
                      Pay via UPI
                    </Button>
                    <Button
                      variant="tonal"
                      disabled={busy}
                      icon="payments"
                      onClick={() => onRecord(t)}
                    >
                      Record payment
                    </Button>
                    {receiverUpi && (
                      <Button
                        variant="text"
                        icon={copiedKey === upiKey ? "check" : "content_copy"}
                        onClick={() => onCopyWithKey(receiverUpi, upiKey)}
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
  );
});
