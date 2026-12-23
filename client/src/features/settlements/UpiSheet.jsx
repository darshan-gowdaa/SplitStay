import { useCopy } from "../../design-system/components/Feedback.jsx";
import { useEffect, useState } from "react";
import {
  Avatar,
  Brand,
  Button,
  CalloutBanner,
  Field,
  Icon,
  MorphLoader,
} from "../../design-system/components/Button.jsx";
import { ProofPicker } from "./ProofPicker.jsx";
import { paise, rupees, whatsappUrl } from "../../lib/format.js";

const UPI_APPS = [
  { id: "any", label: "Any UPI app", scheme: "upi://pay?" },
  { id: "gpay", label: "Google Pay", scheme: "tez://upi/pay?" },
  { id: "phonepe", label: "PhonePe", scheme: "phonepe://pay?" },
  { id: "paytm", label: "Paytm", scheme: "paytmmp://pay?" },
  { id: "bhim", label: "BHIM", scheme: "bhim://upi/pay?" },
];

export function buildUpiQuery(upiId, receiverName, amountPaise, note) {
  const params = new URLSearchParams({
    pa: upiId,
    pn: receiverName,
    am: (amountPaise / 100).toFixed(2),
    cu: "INR",
    tn: note,
  });
  return params.toString();
}

export function UpiSheet({
  demo,
  open,
  transfer,
  receiver,
  flatName,
  onClose,
  onMarkPaid,
  busy,
}) {
  const copyText = useCopy();
  const [amountStr, setAmountStr] = useState(() =>
    transfer ? String(transfer.total / 100) : "",
  );
  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState(null);
  const [qrState, setQrState] = useState({ query: "", url: "" });
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedUtr, setCopiedUtr] = useState(false);
  const [sharedReceipt, setSharedReceipt] = useState(false);

  let validPaise = transfer?.total || 0;
  let amountErr = "";
  try {
    const parsed = paise(amountStr);
    if (parsed <= 0) amountErr = "Enter an amount above zero";
    else if (transfer && parsed > transfer.total)
      amountErr = "Amount exceeds suggested transfer";
    else validPaise = parsed;
  } catch {
    amountErr = amountStr.trim() ? "Enter up to 2 decimals" : "Enter an amount";
  }

  const upiId = receiver?.upiId || "";
  const query =
    !demo && upiId && !amountErr && validPaise > 0
      ? buildUpiQuery(upiId, receiver.name, validPaise, "SplitStay " + flatName)
      : "";

  useEffect(() => {
    let active = true;
    if (!query) return;
    import("qrcode")
      .then((mod) =>
        (mod.default || mod).toDataURL("upi://pay?" + query, {
          width: 200,
          margin: 2,
          color: { dark: "#141c2b", light: "#ffffff" },
        }),
      )
      .then((url) => {
        if (active) setQrState({ query, url });
      })
      .catch(() => {
        if (active) setQrState({ query, url: "" });
      });
    return () => {
      active = false;
    };
  }, [query]);
  const qrUrl = query && qrState.query === query ? qrState.url : "";

  if (!open || !transfer) return null;

  const receiptText = `Hi ${receiver?.name || ""}, I paid ${rupees(validPaise)} on UPI for ${flatName}${utr.trim() ? ` (UTR: ${utr.trim()})` : ""}. Please confirm on SplitStay.`;

  function shareReceipt() {
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator
        .share({ title: "SplitStay UPI payment", text: receiptText })
        .catch(() => {
          copyText(receiptText, setSharedReceipt);
        });
      return;
    }
    copyText(receiptText, setSharedReceipt);
  }

  return (
    <m3e-dialog
      open
      dismissible
      close-label="Close UPI dialog"
      onclosed={onClose}
      aria-label="Pay via UPI"
    >
      <h2 slot="header" className="line">Pay via UPI <Brand name="upi" /></h2>
      <div className="upi-sheet">
        <div className="ledger-row-head">
          <Avatar name={receiver?.name || "Member"} size={40} />
          <div className="row-main">
            <b>{receiver?.name || "Member"}</b>
            <small className="upi-handle">
              {upiId || "No UPI ID saved yet"}
            </small>
          </div>
        </div>
        {upiId && (
          <div className="action-row">
            <Button
              variant="outlined"
              icon={copiedUpi ? "check" : "content_copy"}
              onClick={() => copyText(upiId, setCopiedUpi)}
            >
              {copiedUpi ? "Copied UPI ID" : "Copy UPI ID"}
            </Button>
          </div>
        )}

        <Field>
          Amount (₹)
          <input
            inputMode="decimal"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
            placeholder="0.00"
          />
        </Field>
        {amountErr && <div className="inline-error">{amountErr}</div>}

        {demo ? (
          <CalloutBanner icon="info">
            Practice recording a payment here. QR codes and payment links are
            off in the shared demo. Use fictional details only.
          </CalloutBanner>
        ) : amountErr ? null : !upiId ? (
          <CalloutBanner variant="tertiary" icon="account_balance_wallet">
            Ask {receiver?.name || "your flatmate"} to add their UPI ID under
            Profile → UPI details to enable QR and app links
          </CalloutBanner>
        ) : (
          <>
            <div className="upi-qr-box">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  width={192}
                  height={192}
                  alt={
                    "UPI QR code to pay " +
                    rupees(validPaise) +
                    " to " +
                    receiver.name
                  }
                />
              ) : qrState.query === query ? (
                <span role="alert">
                  QR unavailable. Choose a UPI app below.
                </span>
              ) : (
                <div className="upi-qr-placeholder">
                  <MorphLoader label="Generating QR code" />
                </div>
              )}
              {qrUrl && (
                <small className="num">
                  Scan with any UPI app · {rupees(validPaise)}
                </small>
              )}
            </div>
            <div className="setting-group">
              <h3>Open a UPI app</h3>
              <div className="upi-apps">
                {UPI_APPS.map((app) => (
                  <m3e-button
                    key={app.id}
                    variant="outlined"
                    href={query ? app.scheme + query : undefined}
                    disabled={!query}
                  >
                    <Icon slot="icon" name="open_in_new" />
                    {app.label}
                  </m3e-button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="inline-form">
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
          {utr.trim() && (
            <Button
              type="button"
              variant="text"
              icon={copiedUtr ? "check" : "content_copy"}
              onClick={() => copyText(utr.trim(), setCopiedUtr)}
            >
              {copiedUtr ? "Copied" : "Copy UTR"}
            </Button>
          )}
        </div>

        <ProofPicker proof={proof} onChange={setProof} disabled={busy} />

        {!demo && upiId && !amountErr && validPaise > 0 && (
          <div className="action-row">
            <m3e-button
              variant="text"
              href={whatsappUrl(receiptText)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Brand slot="icon" name="whatsapp" />
              Open WhatsApp
            </m3e-button>
            <Button
              type="button"
              variant="text"
              icon={sharedReceipt ? "check" : "share"}
              onClick={shareReceipt}
            >
              {sharedReceipt ? "Copied" : "Receipt share"}
            </Button>
          </div>
        )}

        {!demo && (
          <CalloutBanner variant="secondary" icon="info">
            Only record a payment after paying. Your flatmate must confirm it
            before balances change.
          </CalloutBanner>
        )}
      </div>
      <div slot="actions" className="actions">
        <Button variant="text" onClick={onClose}>
          Close
        </Button>
        <Button
          disabled={busy || Boolean(amountErr) || validPaise <= 0}
          icon="check"
          onClick={() => {
            onMarkPaid(transfer.receiver, validPaise, {
              utr: utr.trim() || undefined,
              proof: proof
                ? { mimeType: proof.mimeType, base64: proof.base64 }
                : undefined,
            });
          }}
        >
          I already paid
        </Button>
      </div>
    </m3e-dialog>
  );
}
