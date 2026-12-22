import { endpoint } from "@server/endpoint";
import { check } from "@server/middleware/errors";
import { decodeProof } from "@server/modules/settlements/proof";
import { SettlementProof } from "@server/modules/settlements/proof-model";
import { z } from "zod";

export const GET = endpoint(async ({ flat, params }) => {
  const paymentId = z.string().regex(/^[a-f0-9]{24}$/).parse(params.paymentId);
  const payment = flat.payments.id(paymentId);
  check(payment, "Payment not found", 404);
  const doc = await SettlementProof.findOne({
    householdId: flat._id.toString(),
    paymentId,
  }).lean();
  check(doc, "No payment screenshot attached", 404);
  const raw = doc.data;
  const bytes = Buffer.isBuffer(raw)
    ? raw
    : typeof raw?.value === "function"
      ? raw.value(true)
      : Buffer.from(raw.buffer, raw.byteOffset || 0, raw.byteLength ?? raw.length);
  return new Response(bytes, {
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
  check(
    payment?.payer === user.id && payment.status === "pending",
    "Only the payer can upload a screenshot for a pending payment",
    403,
  );
  const parsed = z.strictObject({ proof: z.unknown() }).parse(body);
  const proofDoc = decodeProof(parsed.proof);
  await SettlementProof.findOneAndUpdate(
    { householdId: flat._id.toString(), paymentId },
    {
      householdId: flat._id.toString(),
      paymentId,
      uploadedBy: user.id,
      ...proofDoc,
      createdAt: new Date(),
    },
    { upsert: true, new: true },
  );
  payment.hasProof = true;
  flat.activity.unshift(
    user.name +
      " attached payment screenshot · " +
      new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }),
  );
  if (flat.activity.length > 500) flat.activity = flat.activity.slice(0, 500);
  await flat.save();
  return { ok: true };
});
