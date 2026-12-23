import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { useCopy, useFeedback } from "../../design-system/components/Feedback.jsx";
import { Avatar, Button, CalloutBanner, Card } from "../../design-system/components/Button.jsx";
import { api } from "../../lib/http.js";
import { rupees } from "../../lib/format.js";
import { UpiSettingsCard } from "./UpiSettingsCard.jsx";
import { ReceivedProofsCard } from "./ReceivedProofsCard.jsx";
import { ProfileDialogs } from "./ProfileDialogs.jsx";

function ProfileHeaderSkeleton() {
  return (
    <div className="profile-hero-row" role="status" aria-label="Loading profile">
      <m3e-skeleton animation="wave" shape="circular" className="skel-av-profile" />
      <div className="profile-hero-info skel-stack-tight">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-profile-name" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-profile-email" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-profile-meta" />
      </div>
    </div>
  );
}

export function Profile({ user, calm = false, hidden = false }) {
  const queryClient = useQueryClient();
  const notify = useFeedback();
  const copyText = useCopy();
  const [upiBusy, setUpiBusy] = useState(false);
  const [qrBusy, setQrBusy] = useState(false);
  const [qrVersion, setQrVersion] = useState(0);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedUtr, setCopiedUtr] = useState(false);
  const [showQrDialog, setShowQrDialog] = useState(false);
  const [confirmRemoveQr, setConfirmRemoveQr] = useState(false);
  const [viewProof, setViewProof] = useState(null);

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: ({ signal }) => api("auth/profile", undefined, "GET", signal),
    staleTime: 10000,
    refetchIntervalInBackground: false,
  });
  const proofsQuery = useQuery({
    queryKey: ["received-proofs", user?.id],
    queryFn: ({ signal }) => api("auth/received-proofs", undefined, "GET", signal),
    staleTime: 10000,
    refetchIntervalInBackground: false,
  });

  const profile = profileQuery.data;
  const displayName = profile?.name || user?.name || "Member";
  const displayEmail = profile?.email || user?.email || "";
  const amount = (total) => (hidden ? "••••" : rupees(total));

  async function refreshProfile() {
    await queryClient.invalidateQueries({ queryKey: ["profile"] });
    queryClient.invalidateQueries({ queryKey: ["me"] });
  }

  async function handleSaveUpi(trimmedUpi) {
    setUpiBusy(true);
    try {
      await api("auth/profile", { upiId: trimmedUpi }, "PATCH");
      notify(trimmedUpi ? "UPI ID saved" : "UPI ID cleared");
      queryClient.invalidateQueries({ queryKey: ["household"] });
      await refreshProfile();
      return null;
    } catch (err) {
      const msg = err?.message || "Could not save UPI ID";
      notify(msg, "error");
      return msg;
    } finally {
      setUpiBusy(false);
    }
  }

  async function handleUploadQr(pickedQr) {
    setQrBusy(true);
    try {
      await api("auth/profile/qr", { proof: { mimeType: pickedQr.mimeType, base64: pickedQr.base64 } }, "POST");
      setQrVersion((v) => v + 1);
      notify("UPI QR image saved");
      await refreshProfile();
      return null;
    } catch (err) {
      const msg = err?.message || "Could not upload QR screenshot";
      notify(msg, "error");
      return msg;
    } finally {
      setQrBusy(false);
    }
  }

  async function handleRemoveQr() {
    setQrBusy(true);
    try {
      await api("auth/profile/qr", undefined, "DELETE");
      notify("UPI QR image removed");
      setQrVersion((v) => v + 1);
      await refreshProfile();
    } catch (err) {
      notify(err?.message || "Could not remove QR screenshot", "error");
    } finally {
      setQrBusy(false);
    }
  }

  return (
    <motion.div className="profile-page" initial={calm ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="profile-hero">
        {profileQuery.isPending ? (
          <ProfileHeaderSkeleton />
        ) : (
          <div className="profile-hero-row">
            <Avatar name={displayName} size={64} />
            <div className="profile-hero-info">
              <h2>{displayName}</h2>
              {displayEmail && <p className="profile-hero-email profile-upi-handle">{displayEmail}</p>}
              <div className="meta-row">
                <span className={"status-inline " + (profile?.upiId ? "pos" : "neutral")}>
                  <span className="status-dot" aria-hidden="true" />
                  {profile?.upiId ? "UPI ready" : "UPI not set"}
                </span>
                {profile?.hasQr && (
                  <span className="status-inline pos"><span className="status-dot" aria-hidden="true" />QR saved</span>
                )}
                {profile?.upiId && <span className="meta-item profile-upi-handle">{profile.upiId}</span>}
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
          action={<Button variant="tonal" onClick={() => profileQuery.refetch()}>Retry profile</Button>}
        >
          {profileQuery.error?.message || "Could not load your profile"}
        </CalloutBanner>
      )}
      <div className="profile-grid">
        <UpiSettingsCard
          profile={profile}
          qrVersion={qrVersion}
          upiBusy={upiBusy}
          qrBusy={qrBusy}
          copiedUpi={copiedUpi}
          onCopyUpi={() => copyText(profile.upiId, setCopiedUpi)}
          onSaveUpi={handleSaveUpi}
          onUploadQr={handleUploadQr}
          onViewQr={() => setShowQrDialog(true)}
          onRemoveQr={() => setConfirmRemoveQr(true)}
        />
        <ReceivedProofsCard proofsQuery={proofsQuery} amount={amount} onView={setViewProof} />
      </div>
      <ProfileDialogs
        profile={profile}
        amount={amount}
        qrVersion={qrVersion}
        qrBusy={qrBusy}
        copiedUpi={copiedUpi}
        copiedUtr={copiedUtr}
        onCopyUpi={() => copyText(profile.upiId, setCopiedUpi)}
        onCopyUtr={() => copyText(viewProof.utr, setCopiedUtr)}
        showQrDialog={showQrDialog}
        onCloseQr={() => setShowQrDialog(false)}
        viewProof={viewProof}
        onCloseProof={() => { setViewProof(null); setCopiedUtr(false); }}
        confirmRemoveQr={confirmRemoveQr}
        onCloseRemoveQr={() => setConfirmRemoveQr(false)}
        onConfirmRemoveQr={handleRemoveQr}
      />
    </motion.div>
  );
}
