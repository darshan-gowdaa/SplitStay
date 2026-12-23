import { z } from "zod";
import { check } from "../../middleware/errors.js";
import { ledger } from "../../../../shared/ledger.js";
import { money } from "../expenses/service.js";
export const utrSchema = z
  .string()
  .trim()
  .max(32)
  .transform((v) => v.toUpperCase())
  .refine(
    (v) => v === "" || /^[A-Z0-9]{6,32}$/.test(v),
    "UTR must be 6–32 letters or digits",
  );

export function isPaymentParticipant(payment, uid) {
  return payment.payer === uid || payment.receiver === uid;
}

export function settle(flat, user, input, id, method = "POST", hasProof = false) {
  if (id) {
    const payment = flat.payments.id(id);
    check(payment, "Payment not found", 404);
    if (method === "DELETE") {
      check(
        payment.payer === user.id && payment.status === "pending",
        "Only the payer can cancel a pending payment",
        403,
      );
      payment.deleteOne();
      return "cancelled pending payment";
    }
    check(
      payment.receiver === user.id && payment.status === "pending",
      "Only the receiver can decide a pending payment",
      403,
    );
    const { status } = z
      .strictObject({ status: z.enum(["confirmed", "rejected"]) })
      .parse(input);
    if (status === "confirmed") {
      const due = ledger(flat).transfers.some(
        (t) =>
          t.payer === payment.payer &&
          t.receiver === payment.receiver &&
          t.total >= payment.total,
      );
      check(
        due,
        "Balances changed. Reject this pending payment and record the updated amount.",
        409,
      );
    }
    payment.status = status;
    return payment.status + " payment";
  }
  const { receiver, total, utr } = z
    .strictObject({
      receiver: z.string(),
      total: money,
      utr: utrSchema.optional(),
    })
    .parse(input);
  const payer = user.id;
  check(payer !== receiver, "Choose another flatmate");
  check(
    ledger(flat).transfers.some(
      (t) => t.payer === payer && t.receiver === receiver && t.total >= total,
    ),
    "Refresh balances",
  );
  check(
    !flat.payments.some(
      (p) =>
        p.payer === payer && p.receiver === receiver && p.status === "pending",
    ),
    "Already awaiting confirmation",
  );
  if (utr) {
    check(
      !flat.payments.some(
        (p) => p.status !== "rejected" && p.utr && p.utr === utr,
      ),
      "This UTR reference was already used in this household",
      409,
    );
  }
  flat.payments.unshift({
    payer,
    receiver,
    total,
    status: "pending",
    at: new Date().toISOString(),
    ...(utr ? { utr } : {}),
    ...(hasProof ? { hasProof: true } : {}),
  });
  return hasProof ? "recorded payment with screenshot" : "recorded payment";
}
