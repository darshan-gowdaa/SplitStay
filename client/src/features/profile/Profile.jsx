import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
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
} from "../../design-system/components/Button.jsx";
import { ProofPicker } from "../settlements/ProofPicker.jsx";
import { api } from "../../lib/http.js";
import { friendlyDate, rupees } from "../../lib/format.js";

const UPI_RE = /^[a-zA-Z0-9._-]{2,80}@[a-zA-Z]{2,32}$/;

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
  if (status === "confirmed") {
    return { tone: "pos", label: "Confirmed" };
  }
  if (status === "rejected") {
    return { tone: "neg", label: "Rejected" };
  }
  return { tone: "warn", label: "Pending" };
}

function ProfileHeaderSkeleton() {
  return (
    <div
      className="profile-hero-row"
      role="status"
      aria-label="Loading profile"
    >
      <m3e-skeleton
        animation="wave"
        shape="circular"
        className="skel-av-hero"
      />
      <div className="skel-stack">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-title" />
        <m3e-skeleton
          animation="wave"
          shape="rounded"
          className="skel-line short"
        />
      </div>
    </div>
  );
}

function ProofsListSkeleton({ rows = 3 }) {
  return (
    <div
      className="skel-list"
      role="status"
      aria-label="Loading received payment proofs"
    >
      {Array.from({ length: rows }, (_, i) => (
        <div className="skel-row" key={i}>
          <m3e-skeleton
            animation="wave"
            shape="circular"
            className="skel-av-lg"
          />
          <div className="skel-stack">
            <m3e-skeleton
              animation="wave"
              shape="rounded"
              className="skel-line"
            />
            <m3e-skeleton
              animation="wave"
              shape="rounded"
              className="skel-line short"
            />
          </div>
          <m3e-skeleton animation="wave" shape="rounded" className="skel-amt" />
        </div>
      ))}
    </div>
  );
}

/**
 * User Profile: account summary, default UPI ID + QR screenshot manager,
 * and received UPI payment screenshots across all households.
 */
export function Profile({ user, calm = false, hidden = false }) {
  const queryClient = useQueryClient();
  const [upiDraft, setUpiDraft] = useState(null);
  const [upiBusy, setUpiBusy] = useState(false);
  const [upiError, setUpiError] = useState("");
  const [upiSaved, setUpiSaved] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedUtr, setCopiedUtr] = useState(false);
  const [copyError, setCopyError] = useState("");

  const [pickedQr, setPickedQr] = useState(null);
  const [qrBusy, setQrBusy] = useState(false);
  const [qrError, setQrError] = useState("");
  const [qrSaved, setQrSaved] = useState(false);
  const [qrVersion, setQrVersion] = useState(0);
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [confirmRemoveQr, setConfirmRemoveQr] = useState(false);

  const [viewProof, setViewProof] = useState(null);

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => api("auth/profile"),
    staleTime: 10000,
    refetchIntervalInBackground: false,
  });

  const proofsQuery = useQuery({
    queryKey: ["received-proofs", user?.id],
    queryFn: () => api("auth/received-proofs"),
    staleTime: 10000,
    refetchIntervalInBackground: false,
  });

  const profile = profileQuery.data;
  const displayName = profile?.name || user?.name || "Member";
  const displayEmail = profile?.email || user?.email || "";
  const effectiveUpi = upiDraft ?? (profile?.upiId || "");
  const trimmedUpi = effectiveUpi.trim();
  const items = proofsQuery.data?.items || [];
  const amount = (total) => (hidden ? "••••" : rupees(total));

  async function copyText(text, onDone) {
    if (!text) return;
    setCopyError("");
    try {
      await navigator.clipboard.writeText(text);
      onDone(true);
      setTimeout(() => onDone(false), 2000);
    } catch {
      setCopyError("Couldn’t copy. Select the text and copy it manually.");
    }
  }

  async function saveUpi(e) {
    e.preventDefault();
    if (trimmedUpi && !UPI_RE.test(trimmedUpi)) {
      setUpiError("Enter a valid UPI ID (example: name@okaxis)");
      return;
    }
    setUpiError("");
    setUpiSaved(false);
    setUpiBusy(true);
    try {
      await api("auth/profile", { upiId: trimmedUpi }, "PATCH");
      setUpiSaved(true);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      setUpiDraft(null);
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setTimeout(() => setUpiSaved(false), 2500);
    } catch (err) {
      setUpiError(err?.message || "Could not save UPI ID");
    } finally {
      setUpiBusy(false);
    }
  }

  async function uploadQr() {
    if (!pickedQr) return;
    setQrError("");
    setQrSaved(false);
    setQrBusy(true);
    try {
      await api(
        "auth/profile/qr",
        {
          proof: {
            mimeType: pickedQr.mimeType,
            base64: pickedQr.base64,
          },
        },
        "POST",
      );
      setPickedQr(null);
      setQrVersion((v) => v + 1);
      setQrSaved(true);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setTimeout(() => setQrSaved(false), 2500);
    } catch (err) {
      setQrError(err?.message || "Could not upload QR screenshot");
    } finally {
      setQrBusy(false);
    }
  }

  async function removeQr() {
    setQrError("");
    setQrSaved(false);
    setQrBusy(true);
    try {
      await api("auth/profile/qr", undefined, "DELETE");
      setQrVersion((v) => v + 1);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
    } catch (err) {
      setQrError(err?.message || "Could not remove QR screenshot");
    } finally {
      setQrBusy(false);
    }
  }

  return (
    <motion.div
      className="profile-page"
      initial={calm ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="profile-hero">
        {profileQuery.isPending ? (
          <ProfileHeaderSkeleton />
        ) : (
          <div className="profile-hero-row">
            <Avatar
              name={displayName}
              size={64}
              animate={calm ? false : "hover"}
            />
            <div className="profile-hero-info">
              <h2>{displayName}</h2>
              {displayEmail && (
                <p className="profile-hero-email profile-upi-handle">
                  {displayEmail}
                </p>
              )}
              <div className="meta-row">
                <span
                  className={
                    "status-inline " + (profile?.upiId ? "pos" : "neutral")
                  }
                >
                  <span className="status-dot" aria-hidden="true" />
                  {profile?.upiId ? "UPI ready" : "UPI not set"}
                </span>
                {profile?.hasQr && (
                  <span className="status-inline pos">
                    <span className="status-dot" aria-hidden="true" />
                    QR saved
                  </span>
                )}
                {profile?.upiId && (
                  <span className="meta-item profile-upi-handle">
                    {profile.upiId}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </Card>

      {profileQuery.isError && (
        <CalloutBanner
          variant="error"
          icon="error"
          label="Profile error"
          action={
            <Button variant="tonal" onClick={() => profileQuery.refetch()}>
              Retry profile
            </Button>
          }
        >
          {profileQuery.error?.message || "Could not load your profile"}
        </CalloutBanner>
      )}

      <div className="profile-grid">
        <Card className="profile-card">
          <div className="line card-head">
            <div>
              <h2>UPI details &amp; QR</h2>
              <small>Synced across every household</small>
            </div>
            <Brand name="upi" />
          </div>

          <form className="profile-upi-form" onSubmit={saveUpi} noValidate>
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
                disabled={
                  upiBusy || !profile || trimmedUpi === (profile.upiId || "")
                }
              >
                {upiSaved ? "Saved" : upiBusy ? "Saving…" : "Save UPI ID"}
              </Button>
              <Button
                type="button"
                variant="outlined"
                icon={copiedUpi ? "check" : "content_copy"}
                disabled={!profile?.upiId || trimmedUpi !== profile.upiId}
                onClick={() => copyText(profile.upiId, setCopiedUpi)}
              >
                {copiedUpi ? "Copied" : "Copy UPI ID"}
              </Button>
            </div>
            {upiError && (
              <div role="alert" id="upi-error" className="inline-error">
                {upiError}
              </div>
            )}
            {copyError && !viewProof && !showQrDialog && (
              <div role="alert" className="inline-error">
                {copyError}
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
                  <Button
                    type="button"
                    variant="outlined"
                    icon="visibility"
                    onClick={() => {
                      setCopyError("");
                      setShowQrDialog(true);
                    }}
                  >
                    View
                  </Button>
                  <Button
                    type="button"
                    variant="text"
                    disabled={qrBusy}
                    onClick={() => setConfirmRemoveQr(true)}
                  >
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
                <Button
                  type="button"
                  icon="upload"
                  disabled={qrBusy}
                  onClick={uploadQr}
                >
                  {qrBusy
                    ? "Uploading…"
                    : profile?.hasQr
                      ? "Replace QR"
                      : "Save QR"}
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

          {proofsQuery.isPending && <ProofsListSkeleton rows={3} />}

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

          {!proofsQuery.isPending &&
            !proofsQuery.isError &&
            items.length > 0 && (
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
                          <span className="meta-item">
                            {item.householdName}
                          </span>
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
                            onClick={() => {
                              setCopyError("");
                              setViewProof(item);
                            }}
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
      </div>

      {showQrDialog && (
        <m3e-dialog
          open
          dismissible
          close-label="Close QR preview"
          onclosed={() => {
            setCopyError("");
            setShowQrDialog(false);
          }}
          aria-label="Saved UPI QR screenshot"
        >
          <h2 slot="header">My UPI QR</h2>
          <div className="upi-sheet">
            {copyError && (
              <div role="alert" className="inline-error">
                {copyError}
              </div>
            )}
            {profile?.upiId && (
              <small className="profile-upi-handle">{profile.upiId}</small>
            )}
            <img
              src={"/api/auth/profile/qr?v=" + qrVersion}
              alt="My saved UPI QR code"
              className="proof-full"
            />
          </div>
          <div slot="actions" className="action-row">
            {profile?.upiId && (
              <Button
                variant="outlined"
                icon={copiedUpi ? "check" : "content_copy"}
                onClick={() => copyText(profile.upiId, setCopiedUpi)}
              >
                {copiedUpi ? "Copied" : "Copy UPI ID"}
              </Button>
            )}
            <Button
              variant="text"
              onClick={() => {
                setCopyError("");
                setShowQrDialog(false);
              }}
            >
              Close
            </Button>
          </div>
        </m3e-dialog>
      )}

      {viewProof && (
        <m3e-dialog
          open
          dismissible
          close-label="Close screenshot"
          onclosed={() => {
            setViewProof(null);
            setCopyError("");
            setCopiedUtr(false);
          }}
          aria-label="Received payment screenshot"
        >
          <h2 slot="header">Payment proof · {amount(viewProof.total)}</h2>
          <div className="upi-sheet">
            {copyError && (
              <div role="alert" className="inline-error">
                {copyError}
              </div>
            )}
            <small className="profile-upi-handle">
              {viewProof.payerName} · {viewProof.householdName}
              {viewProof.utr ? " · UTR " + viewProof.utr : ""}
            </small>
            <img
              src={
                "/api/households/" +
                viewProof.householdId +
                "/settlements/" +
                viewProof.paymentId +
                "/proof"
              }
              alt={"Payment screenshot from " + viewProof.payerName}
              className="proof-full"
            />
            <CalloutBanner variant="secondary" icon="info">
              Verify this transfer in your bank or UPI app before confirming
            </CalloutBanner>
          </div>
          <div slot="actions" className="action-row">
            {viewProof.utr && (
              <Button
                variant="outlined"
                icon={copiedUtr ? "check" : "content_copy"}
                onClick={() => copyText(viewProof.utr, setCopiedUtr)}
              >
                {copiedUtr ? "Copied UTR" : "Copy UTR"}
              </Button>
            )}
            <Button
              variant="text"
              onClick={() => {
                setViewProof(null);
                setCopyError("");
                setCopiedUtr(false);
              }}
            >
              Close
            </Button>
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
        onClose={() => setConfirmRemoveQr(false)}
        onConfirm={removeQr}
      />
    </motion.div>
  );
}
