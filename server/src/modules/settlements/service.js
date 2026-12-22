import { z } from "zod";
import { check } from "../../middleware/errors.js";
import { ledger } from "../../../../shared/ledger.js";
export function settle(flat, user, input, id) {
  if (id) {
    const payment = flat.payments.id(id);
    check(
      payment?.receiver === user.id && payment.status === "pending",
      "Only the receiver can decide a pending payment",
      403,
    );
    payment.status = z
      .strictObject({ status: z.enum(["confirmed", "rejected"]) })
      .parse(input).status;
    return payment.status + " payment";
  }
  const { receiver, total } = z
    .strictObject({ receiver: z.string(), total: z.int().positive() })
    .parse(input);
  const payer = user.id;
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
  flat.payments.unshift({ payer, receiver, total, status: "pending" });
  return "recorded payment";
}
