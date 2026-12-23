import { useState } from "react";
import {
  Brand,
  Button,
  Card,
  Field,
} from "../../design-system/components/Button.jsx";
import { ProofPicker } from "../settlements/ProofPicker.jsx";

const UPI_RE = /^[a-zA-Z0-9._-]{2,80}@[a-zA-Z]{2,32}$/;

export function UpiSettingsCard({
  profile,
  qrVersion,
  upiBusy,
  qrBusy,
  copiedUpi,
  onCopyUpi,
  onSaveUpi,
  onUploadQr,
  onViewQr,
  onRemoveQr,
}) {
  const [upiDraft, setUpiDraft] = useState(null);
  const [upiError, setUpiError] = useState("");
  const [upiSaved, setUpiSaved] = useState(false);
  const [pickedQr, setPickedQr] = useState(null);
  const [qrError, setQrError] = useState("");
  const [qrSaved, setQrSaved] = useState(false);

  const effectiveUpi = upiDraft ?? (profile?.upiId || "");
  const trimmedUpi = effectiveUpi.trim();

  async function submitUpi(e) {
    e.preventDefault();
    if (trimmedUpi && !UPI_RE.test(trimmedUpi)) {
      setUpiError("Enter a valid UPI ID (example: name@okaxis)");
      return;
    }
    setUpiError("");
    setUpiSaved(false);
    const err = await onSaveUpi(trimmedUpi);
    if (err) {
      setUpiError(err);
      return;
    }
    setUpiDraft(null);
    setUpiSaved(true);
    setTimeout(() => setUpiSaved(false), 2500);
  }

  async function submitQr() {
    if (!pickedQr) return;
    setQrError("");
    setQrSaved(false);
    const err = await onUploadQr(pickedQr);
    if (err) {
      setQrError(err);
      return;
    }
    setPickedQr(null);
    setQrSaved(true);
    setTimeout(() => setQrSaved(false), 2500);
  }

  return (
    <Card className="profile-card">
      <div className="line card-head">
        <div>
          <h2>UPI details &amp; QR</h2>
          <small>Synced across every household</small>
        </div>
        <Brand name="upi" />
      </div>

      <form className="profile-upi-form" onSubmit={submitUpi} noValidate>
        <Field>
          Default UPI ID
          <input
            value={effectiveUpi}
            maxLength={120}
            autoComplete="off"
            placeholder="name@okaxis"
            disabled={upiBusy || !profile}
            aria-invalid={Boolean(upiError)}
            aria-describedby={upiError ? "upi-error" : undefined}
            onChange={(e) => {
              setUpiDraft(e.target.value);
              setUpiError("");
              setUpiSaved(false);
            }}
          />
        </Field>
        <div className="action-row">
          <Button
            type="submit"
            icon={upiSaved ? "check" : "save"}
            disabled={upiBusy || !profile || trimmedUpi === (profile.upiId || "")}
          >
            {upiSaved ? "Saved" : upiBusy ? "Saving…" : "Save UPI ID"}
          </Button>
          <Button
            type="button"
            variant="outlined"
            icon={copiedUpi ? "check" : "content_copy"}
            disabled={!profile?.upiId || trimmedUpi !== profile.upiId}
            onClick={onCopyUpi}
          >
            {copiedUpi ? "Copied" : "Copy UPI ID"}
          </Button>
        </div>
        {upiError && (
          <div role="alert" id="upi-error" className="inline-error">
            {upiError}
          </div>
        )}
      </form>

      <m3e-divider />

      <div className="profile-qr-section">
        <div className="line">
          <h3>UPI QR screenshot</h3>
          {qrSaved && (
            <span className="status-inline pos">
              <span className="status-dot" aria-hidden="true" />
              Updated
            </span>
          )}
        </div>

        {profile?.hasQr && (
          <div className="proof-preview-card profile-qr-saved">
            <img
              src={"/api/auth/profile/qr?v=" + qrVersion}
              alt="My saved UPI QR code"
              className="proof-thumb"
            />
            <div className="row-main">
              <b>Saved QR screenshot</b>
              <small>Shown when flatmates settle up</small>
            </div>
            <div className="action-row">
              <Button type="button" variant="outlined" icon="visibility" onClick={onViewQr}>
                View
              </Button>
              <Button type="button" variant="text" disabled={qrBusy} onClick={onRemoveQr}>
                Remove
              </Button>
            </div>
          </div>
        )}

        <ProofPicker
          label="UPI QR image"
          proof={pickedQr}
          onChange={(next) => {
            setPickedQr(next);
            setQrError("");
          }}
          disabled={qrBusy}
        />

        {pickedQr && (
          <div className="profile-qr-actions">
            <Button type="button" icon="upload" disabled={qrBusy} onClick={submitQr}>
              {qrBusy ? "Uploading…" : profile?.hasQr ? "Replace QR" : "Save QR"}
            </Button>
          </div>
        )}

        {qrError && (
          <div role="alert" className="inline-error">
            {qrError}
          </div>
        )}
      </div>
    </Card>
  );
}
