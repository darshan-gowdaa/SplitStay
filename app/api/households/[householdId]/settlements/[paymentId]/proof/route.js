import { endpoint } from "@server/endpoint";
import { logError } from "@server/logger";
import { check } from "@server/middleware/errors";
import { decodeProof, toImageBuffer } from "@server/modules/settlements/proof";
import { SettlementProof } from "@server/modules/settlements/proof-model";
import { isPaymentParticipant } from "@server/modules/settlements/service";
import { z } from "zod";

export const GET = endpoint(async ({ flat, params, user }) => {
  const paymentId = z.string().regex(/^[a-f0-9]{24}$/).parse(params.paymentId);
  const payment = flat.payments.id(paymentId);
  check(payment && isPaymentParticipant(payment, user.id), "Payment not found", 404);
  const doc = await SettlementProof.findOne({
    householdId: flat._id.toString(),
    paymentId,
  }).lean();
  check(doc, "No payment screenshot attached", 404);
  return new Response(toImageBuffer(doc.data), {
    headers: {
      "Content-Type": doc.mimeType,
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
    },
  });
});

export const POST = endpoint(async ({ flat, user, body, params }) => {
  const paymentId = z.string().regex(/^[a-f0-9]{24}$/).parse(params.paymentId);
  const payment = flat.payments.id(paymentId);
  check(payment, "Payment not found", 404);
  check(
    payment.payer === user.id && payment.status === "pending",
    "Only the payer can upload a screenshot for a pending payment",
    403,
  );
  const parsed = z.strictObject({ proof: z.unknown() }).parse(body);
  const proofDoc = decodeProof(parsed.proof);
  const hadProof = Boolean(payment.hasProof);
  payment.hasProof = true;
  flat.activity.unshift(
    user.name +
      " attached payment screenshot · " +
      new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
  );
  if (flat.activity.length > 500) flat.activity = flat.activity.slice(0, 500);
  await flat.save();
  try {
    await SettlementProof.findOneAndUpdate(
      { householdId: flat._id.toString(), paymentId },
      {
        householdId: flat._id.toString(),
        paymentId,
        uploadedBy: user.id,
        ...proofDoc,
        createdAt: new Date(),
      },
      { upsert: true, returnDocument: "after" },
    );
  } catch (err) {
    try {
      const saved = flat.payments.id(paymentId);
      if (saved) {
        saved.hasProof = hadProof;
        await flat.save();
      }
    } catch (revertErr) {
      logError("settlement.proof_rollback_failed", { error: revertErr });
    }
    throw err;
  }
  return { ok: true };
});
