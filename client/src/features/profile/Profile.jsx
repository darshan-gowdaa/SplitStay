import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  Avatar,
  Button,
  CalloutBanner,
  Card,
  ConfirmDialog,
  Empty,
  Field,
  Icon,
  StatusBadge,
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
    return { tone: "pos", icon: "check_circle", label: "Confirmed" };
  }
  if (status === "rejected") {
    return { tone: "neg", icon: "cancel", label: "Rejected" };
  }
  return { tone: "warn", icon: "schedule", label: "Pending" };
}

function ProfileHeaderSkeleton() {
  return (
    <div
      className="profile-hero-row"
      role="status"
      aria-label="Loading profile"
    >
      <m3e-skeleton animation="wave" shape="circular" className="skel-av-xl" />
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
 * and gallery of received UPI payment screenshots across all households.
 */
export function Profile({ user, calm = false }) {
  const queryClient = useQueryClient();
  const [upiDraft, setUpiDraft] = useState(null);
  const [upiBusy, setUpiBusy] = useState(false);
  const [upiError, setUpiError] = useState("");
  const [upiSaved, setUpiSaved] = useState(false);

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
  const items = proofsQuery.data?.items || [];

  async function saveUpi(e) {
    e.preventDefault();
    const clean = effectiveUpi.trim();
    if (clean && !UPI_RE.test(clean)) {
      setUpiError("Enter a valid UPI ID (e.g. name@okaxis)");
      return;
    }
    setUpiError("");
    setUpiSaved(false);
    setUpiBusy(true);
    try {
      await api("auth/profile", { upiId: clean }, "PATCH");
      setUpiDraft(clean);
      setUpiSaved(true);
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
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
      initial={calm ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="profile-hero">
        {profileQuery.isPending && !user ? (
          <ProfileHeaderSkeleton />
        ) : (
          <div className="profile-hero-row">
            <Avatar
              name={displayName}
              size={72}
              animate={calm ? false : "hover"}
            />
            <div className="profile-hero-info">
              <h2>{displayName}</h2>
              {displayEmail && (
                <p className="profile-hero-email">{displayEmail}</p>
              )}
              <div className="profile-badges">
                <StatusBadge
                  tone={profile?.upiId ? "pos" : "neutral"}
                  icon={
                    profile?.upiId ? "account_balance_wallet" : "qr_code_2"
                  }
                >
                  {profile?.upiId ? "UPI ready" : "Add UPI ID"}
                </StatusBadge>
                {profile?.hasQr && (
                  <StatusBadge tone="pos" icon="qr_code_scanner">
                    QR saved
                  </StatusBadge>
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
              Retry
            </Button>
          }
        >
          {profileQuery.error?.message || "Could not load your profile."}
        </CalloutBanner>
      )}

      <div className="profile-grid">
        <Card className="profile-card">
          <div className="line card-head">
            <div>
              <h2>My UPI details &amp; QR</h2>
              <small>Synced across every household you belong to</small>
            </div>
            <Icon name="qr_code_2" />
          </div>

          <form className="profile-upi-form" onSubmit={saveUpi} noValidate>
            <div className="inline-form">
              <Field>
                Default UPI ID
                <input
                  value={effectiveUpi}
                  maxLength={120}
                  autoComplete="off"
                  placeholder="e.g. name@okaxis"
                  disabled={upiBusy || profileQuery.isPending}
                  onChange={(e) => {
                    setUpiDraft(e.target.value);
                    setUpiError("");
                    setUpiSaved(false);
                  }}
                />
              </Field>
              <Button
                type="submit"
                icon={upiSaved ? "check" : "save"}
                disabled={upiBusy || profileQuery.isPending}
              >
                {upiSaved ? "Saved" : upiBusy ? "Saving…" : "Save"}
              </Button>
            </div>
            {upiError && (
              <div role="alert" className="inline-error">
                {upiError}
              </div>
            )}
          </form>

          <m3e-divider />

          <div className="profile-qr-section">
            <div className="line">
              <h3>My UPI QR screenshot</h3>
              {qrSaved && (
                <StatusBadge tone="pos" icon="check_circle">
                  Updated
                </StatusBadge>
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
                  <small>Flatmates can scan this when settling up</small>
                </div>
                <div className="actions">
                  <Button
                    type="button"
                    variant="outlined"
                    icon="visibility"
                    onClick={() => setShowQrDialog(true)}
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
              <small>UPI proofs submitted to you across all flats</small>
            </div>
            {!proofsQuery.isPending && items.length > 0 && (
              <StatusBadge tone="neutral" icon="receipt_long">
                {items.length}
              </StatusBadge>
            )}
          </div>

          {proofsQuery.isPending && <ProofsListSkeleton rows={3} />}

          {proofsQuery.isError && (
            <CalloutBanner
              variant="error"
              icon="error"
              label="Received proofs error"
              action={
                <Button variant="tonal" onClick={() => proofsQuery.refetch()}>
                  Retry
                </Button>
              }
            >
              {proofsQuery.error?.message ||
                "Could not load received payment screenshots."}
            </CalloutBanner>
          )}

          {!proofsQuery.isPending &&
            !proofsQuery.isError &&
            !items.length && (
              <Empty icon="receipt_long">
                No UPI payment screenshots received yet. Proofs sent to you
                across any flat will appear here.
              </Empty>
            )}

          {!proofsQuery.isPending &&
            !proofsQuery.isError &&
            items.length > 0 && (
              <m3e-list variant="segmented" className="seg-list profile-proof-list">
                {items.map((item) => {
                  const meta = proofStatusMeta(item.status);
                  const dateLabel = formatProofDate(item.at);
                  return (
                    <m3e-list-item key={item.paymentId}>
                      <Avatar slot="leading" name={item.payerName} />
                      <span className="actions">
                        <b>{item.payerName}</b>
                        <StatusBadge tone={meta.tone} icon={meta.icon}>
                          {meta.label}
                        </StatusBadge>
                      </span>
                      <div slot="supporting-text" className="seg-support">
                        <small className="profile-proof-meta">
                          {item.householdName}
                          {dateLabel ? " · " + dateLabel : ""}
                        </small>
                        <div className="choices">
                          {item.utr && (
                            <StatusBadge tone="neutral" icon="tag">
                              UTR: {item.utr}
                            </StatusBadge>
                          )}
                          <Button
                            type="button"
                            variant="outlined"
                            icon="image"
                            onClick={() => setViewProof(item)}
                          >
                            View screenshot
                          </Button>
                        </div>
                      </div>
                      <b slot="trailing" className="num">
                        {rupees(item.total)}
                      </b>
                    </m3e-list-item>
                  );
                })}
              </m3e-list>
            )}
        </Card>
      </div>

      {showQrDialog && (
        <m3e-dialog
          open
          dismissible
          close-label="Close QR preview"
          onclosed={() => setShowQrDialog(false)}
          aria-label="Saved UPI QR screenshot"
        >
          <h2 slot="header">My UPI QR</h2>
          <div className="upi-sheet">
            {effectiveUpi && <small>{effectiveUpi}</small>}
            <img
              src={"/api/auth/profile/qr?v=" + qrVersion}
              alt="My saved UPI QR code"
              className="proof-full"
            />
          </div>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={() => setShowQrDialog(false)}>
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
          onclosed={() => setViewProof(null)}
          aria-label="Received payment screenshot"
        >
          <h2 slot="header">Payment proof · {rupees(viewProof.total)}</h2>
          <div className="upi-sheet">
            <small>
              {viewProof.payerName} · {viewProof.householdName}
              {viewProof.utr ? " · UTR: " + viewProof.utr : ""}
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

      <ConfirmDialog
        open={confirmRemoveQr}
        title="Remove saved QR screenshot?"
        body="Flatmates will no longer see your uploaded QR screenshot until you upload a new one."
        confirmLabel="Remove QR"
        destructive
        busy={qrBusy}
        onClose={() => setConfirmRemoveQr(false)}
        onConfirm={removeQr}
      />
    </motion.div>
  );
}
