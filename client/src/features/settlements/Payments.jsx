import { useCallback, useMemo, useState } from "react";
import { useCopy } from "../../design-system/components/Feedback.jsx";
import { ConfirmDialog } from "../../design-system/components/Controls.jsx";
import { UpiSheet } from "./UpiSheet.jsx";
import { TransferList } from "./TransferList.jsx";
import { PaymentHistory } from "./PaymentHistory.jsx";
import { PaymentDialogs } from "./PaymentDialogs.jsx";
import { paise, rupees } from "../../lib/format.js";

export function Payments({ reviewId, flat, path, user, name, save, busy, amount }) {
  const copyText = useCopy();
  const target = reviewId && flat.reviewPayment?._id === reviewId ? flat.reviewPayment : null;
  const history = target
    ? [target, ...flat.payments.filter((payment) => payment._id !== target._id)]
    : flat.payments;

  const [review, setReview] = useState(null);
  const [upiTransfer, setUpiTransfer] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState(null);
  const [attachTarget, setAttachTarget] = useState(null);
  const [attachProof, setAttachProof] = useState(null);
  const [viewProof, setViewProof] = useState(null);
  const [amountError, setAmountError] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [copied, setCopied] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");

  const copyWithKey = useCallback((text, key) => copyText(text, (ok) => setCopiedKey(ok ? key : "")), [copyText]);
  const shareReceipt = useCallback(
    (p) => {
      const text = `SplitStay receipt (${flat.name}): ${name(p.payer)} → ${name(p.receiver)} ${rupees(p.total)} · ${p.status}${p.utr ? ` · UTR ${p.utr}` : ""}`;
      if (typeof navigator !== "undefined" && navigator.share) {
        navigator.share({ title: "SplitStay receipt", text }).catch(() => copyWithKey(text, "receipt-" + p._id));
        return;
      }
      copyWithKey(text, "receipt-" + p._id);
    },
    [flat.name, name, copyWithKey],
  );
  const copyTransfers = useCallback(() => {
    const text = flat.transfers.length
      ? [`SplitStay — ${flat.name} suggested transfers:`, ...flat.transfers.map((t) => `• ${name(t.payer)} → ${name(t.receiver)}: ${rupees(t.total)}`)].join("\n")
      : `SplitStay — ${flat.name}: Everyone is all settled`;
    copyText(text, setCopied);
  }, [flat.name, flat.transfers, name, copyText]);

  const openRecord = useCallback((t) => {
    setCustomAmount(String(t.total / 100)); setUtr(""); setProof(null); setAmountError("");
    setReview({ payment: t, status: null });
  }, []);
  const openAttachProof = useCallback((p) => { setAttachProof(null); setAttachTarget(p); }, []);

  function submitReview() {
    const { payment: p, status } = review;
    if (status) { save("payments", { status }, p._id, () => setReview(null)); return; }
    let val;
    try {
      val = paise(customAmount);
      if (val <= 0 || val > p.total) throw new Error("Enter an amount up to the suggested transfer");
    } catch (err) { setAmountError(err.message); return; }
    const cleanUtr = utr.trim().toUpperCase();
    if (cleanUtr && !/^[A-Z0-9]{6,32}$/.test(cleanUtr)) { setAmountError("UTR must be 6–32 letters or digits"); return; }
    save(
      "payments",
      { receiver: p.receiver, total: val, ...(cleanUtr ? { utr: cleanUtr } : {}), ...(proof ? { proof: { mimeType: proof.mimeType, base64: proof.base64 } } : {}) },
      undefined,
      () => setReview(null),
    );
  }

  const upiReceiver = upiTransfer ? flat.members.find((m) => m.uid === upiTransfer.receiver) : null;
  const rawEdgesCount = useMemo(() => {
    const rawEdges = new Set();
    for (const e of flat.expenses || []) {
      for (const part of e.parts || []) {
        if (part.id !== e.payer && part.amount > 0) rawEdges.add([part.id, e.payer].sort().join("/"));
      }
    }
    return rawEdges.size;
  }, [flat.expenses]);
  const myUpiId = flat.members.find((m) => m.uid === user.id)?.upiId || "";
  const paymentHistory = (
    <PaymentHistory
      history={history} target={target} user={user} name={name} busy={busy} amount={amount}
      copiedKey={copiedKey} onCopyWithKey={copyWithKey} onReview={setReview}
      onViewProof={setViewProof} onAttachProof={openAttachProof}
      onCancel={setCancelTarget} onShareReceipt={shareReceipt}
    />
  );

  return (
    <div className="workbench settle-workbench">
      {target && paymentHistory}
      <TransferList
        flat={flat} user={user} name={name} busy={busy} amount={amount}
        copied={copied} copiedKey={copiedKey}
        savedTransfers={Math.max(0, rawEdgesCount - flat.transfers.length)}
        rawEdgesCount={rawEdgesCount} myUpiId={myUpiId}
        onCopyTransfers={copyTransfers} onCopyWithKey={copyWithKey}
        onPayUpi={setUpiTransfer} onRecord={openRecord}
      />
      {!target && paymentHistory}
      <UpiSheet
        key={upiTransfer ? `${upiTransfer.payer}/${upiTransfer.receiver}/${upiTransfer.total}` : "closed"}
        open={Boolean(upiTransfer)} demo={user.demo} transfer={upiTransfer}
        receiver={upiReceiver} flatName={flat.name} busy={busy}
        onClose={() => setUpiTransfer(null)}
        onMarkPaid={(receiver, total, extra) =>
          save("payments", { receiver, total, ...(extra?.utr ? { utr: extra.utr } : {}), ...(extra?.proof ? { proof: extra.proof } : {}) }, undefined, () => setUpiTransfer(null))
        }
      />
      <PaymentDialogs
        path={path} name={name} busy={busy} amount={amount} copiedKey={copiedKey}
        onCopyWithKey={copyWithKey} viewProof={viewProof} onCloseViewProof={() => setViewProof(null)}
        attachTarget={attachTarget} attachProof={attachProof} onAttachProofChange={setAttachProof}
        onSaveAttach={() => save("payments", { proof: { mimeType: attachProof.mimeType, base64: attachProof.base64 } }, attachTarget._id + "/proof", () => setAttachTarget(null), "POST")}
        onCloseAttach={() => setAttachTarget(null)} review={review} customAmount={customAmount}
        onAmountChange={(v) => { setCustomAmount(v); setAmountError(""); }} utr={utr} onUtrChange={setUtr}
        proof={proof} onProofChange={setProof} amountError={amountError}
        onSubmitReview={submitReview} onCloseReview={() => setReview(null)}
      />
      <ConfirmDialog
        open={Boolean(cancelTarget)} title="Cancel pending payment?"
        body="Removes your unconfirmed payment record so you can enter the correct amount."
        confirmLabel="Cancel record" destructive busy={busy}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => { if (cancelTarget) save("payments", undefined, cancelTarget._id, undefined, "DELETE"); }}
      />
    </div>
  );
}
