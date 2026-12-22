import { useEffect, useState } from "react";
import {
  Avatar,
  Button,
  CalloutBanner,
  Field,
  Icon,
} from "../../design-system/components/Button.jsx";
import { ProofPicker } from "./ProofPicker.jsx";
import { copyText, paise, rupees, whatsappUrl } from "../../lib/format.js";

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
  open,
  transfer,
  receiver,
  flatName,
  onClose,
  onMarkPaid,
  busy,
}) {
  const [amountStr, setAmountStr] = useState(() =>
    transfer ? String(transfer.total / 100) : "",
  );
  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState(null);
  const [qrState, setQrState] = useState({ query: "", url: "" });
  const [copied, setCopied] = useState(false);

  let validPaise = transfer?.total || 0;
  let amountErr = "";
  try {
    const parsed = paise(amountStr);
    if (parsed <= 0) amountErr = "Enter an amount above zero";
    else if (transfer && parsed > transfer.total)
      amountErr = "Amount exceeds suggested transfer";
    else validPaise = parsed;
  } catch {
    if (amountStr.trim()) amountErr = "Enter up to 2 decimals";
  }

  const upiId = receiver?.upiId || "";
  const query =
    upiId && !amountErr && validPaise > 0
      ? buildUpiQuery(
          upiId,
          receiver.name,
          validPaise,
          "SplitStay " + flatName,
        )
      : "";

  useEffect(() => {
    let active = true;
    if (!query) return;
    import("qrcode")
      .then((mod) =>
        (mod.default || mod).toDataURL("upi://pay?" + query, {
          width: 220,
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

  return (
    <m3e-dialog
      open
      dismissible
      close-label="Close UPI dialog"
      onclosed={onClose}
      aria-label="Pay via UPI"
    >
      <h2 slot="header">Pay via UPI</h2>
      <div className="upi-sheet">
        <div className="row">
          <Avatar name={receiver?.name || "Member"} size={44} />
          <div className="row-main">
            <b>{receiver?.name || "Member"}</b>
            <small>{upiId || "No UPI ID saved yet"}</small>
          </div>
          {upiId && (
            <Button
              variant="text"
              icon={copied ? "check" : "content_copy"}
              onClick={() => copyText(upiId, setCopied)}
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          )}
        </div>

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

        {!upiId ? (
          <CalloutBanner variant="tertiary" icon="account_balance_wallet">
            Ask {receiver?.name || "your flatmate"} to add their UPI ID under
            Flat → My UPI ID to show QR code and direct app buttons.
          </CalloutBanner>
        ) : (
          <>
            <div className="upi-qr-box">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  width={220}
                  height={220}
                  alt={"UPI QR code to pay " + rupees(validPaise) + " to " + receiver.name}
                />
              ) : (
                <m3e-skeleton
                  animation="wave"
                  shape="rounded"
                  className="upi-qr-placeholder"
                  aria-label="Generating QR code"
                />
              )}
              <small className="num">
                Scan with any UPI app · {rupees(validPaise)}
              </small>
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

        {upiId && !amountErr && validPaise > 0 && (
          <m3e-button
            variant="text"
            href={whatsappUrl(
              `Hi ${receiver?.name || ""}, I paid ${rupees(validPaise)} on UPI for ${flatName}${utr.trim() ? ` (UTR: ${utr.trim()})` : ""}. Please confirm on SplitStay!`,
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon slot="icon" name="share" />
            Share update on WhatsApp
          </m3e-button>
        )}

        <CalloutBanner variant="secondary" icon="info">
          Opens your UPI app directly. Attached screenshots and UTRs help your
          flatmate verify manually — SplitStay does not verify bank transfers.
        </CalloutBanner>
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
            onClose();
          }}
        >
          I already paid
        </Button>
      </div>
    </m3e-dialog>
  );
}
