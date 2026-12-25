import { Button, CalloutBanner } from "../../design-system/components/Button.jsx";
import { ConfirmDialog } from "../../design-system/components/Controls.jsx";

export function ProfileDialogs({
  profile,
  amount,
  qrVersion,
  qrBusy,
  copiedUpi,
  copiedUtr,
  onCopyUpi,
  onCopyUtr,
  showQrDialog,
  onCloseQr,
  viewProof,
  onCloseProof,
  confirmRemoveQr,
  onCloseRemoveQr,
  onConfirmRemoveQr,
}) {
  return (
    <>
      {showQrDialog && (
        <m3e-dialog open dismissible close-label="Close QR preview" onclosed={onCloseQr} aria-label="Saved UPI QR screenshot">
          <h2 slot="header">My UPI QR</h2>
          <div className="upi-sheet">
            {profile?.upiId && <small className="profile-upi-handle">{profile.upiId}</small>}
            <img src={"/api/auth/profile/qr?v=" + qrVersion} alt="My saved UPI QR code" className="proof-full" />
          </div>
          <div slot="actions" className="action-row">
            {profile?.upiId && (
              <Button variant="outlined" icon={copiedUpi ? "check" : "content_copy"} onClick={onCopyUpi}>
                {copiedUpi ? "Copied" : "Copy UPI ID"}
              </Button>
            )}
            <Button variant="text" onClick={onCloseQr}>Close</Button>
          </div>
        </m3e-dialog>
      )}
      {viewProof && (
        <m3e-dialog open dismissible close-label="Close screenshot" onclosed={onCloseProof} aria-label="Received payment screenshot">
          <h2 slot="header">Payment proof · {amount(viewProof.total)}</h2>
          <div className="upi-sheet">
            <small className="profile-upi-handle">
              {viewProof.payerName} · {viewProof.householdName}
              {viewProof.utr ? " · UTR " + viewProof.utr : ""}
            </small>
            <img
              src={`/api/households/${viewProof.householdId}/settlements/${viewProof.paymentId}/proof`}
              alt={"Payment screenshot from " + viewProof.payerName}
              className="proof-full"
            />
            <CalloutBanner variant="secondary" icon="info">
              Verify this transfer in your bank or UPI app before confirming
            </CalloutBanner>
          </div>
          <div slot="actions" className="action-row">
            {viewProof.utr && (
              <Button variant="outlined" icon={copiedUtr ? "check" : "content_copy"} onClick={onCopyUtr}>
                {copiedUtr ? "Copied UTR" : "Copy UTR"}
              </Button>
            )}
            <Button variant="text" onClick={onCloseProof}>Close</Button>
          </div>
        </m3e-dialog>
      )}
      <ConfirmDialog
        open={confirmRemoveQr}
        title="Remove saved QR screenshot?"
        body="Flatmates will no longer see your uploaded QR screenshot until you upload a new one"
        confirmLabel="Remove QR"
        destructive
        busy={qrBusy}
        onClose={onCloseRemoveQr}
        onConfirm={onConfirmRemoveQr}
      />
    </>
  );
}
