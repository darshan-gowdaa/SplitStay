import { paise } from "../../lib/format.js";

export const UPI_APPS = [
  { id: "any", label: "Any UPI app", scheme: "upi://pay?" },
  { id: "gpay", label: "Google Pay", scheme: "tez://upi/pay?" },
  { id: "phonepe", label: "PhonePe", scheme: "phonepe://pay?" },
  { id: "paytm", label: "Paytm", scheme: "paytmmp://pay?" },
  { id: "bhim", label: "BHIM", scheme: "bhim://upi/pay?" },
];

export function buildUpiQuery(upiId, receiverName, amountPaise, note) {
  return new URLSearchParams({
    pa: upiId,
    pn: receiverName,
    am: (amountPaise / 100).toFixed(2),
    cu: "INR",
    tn: note,
  }).toString();
}

export function validateUpiAmount(amountStr, transfer) {
  try {
    const parsed = paise(amountStr);
    if (parsed <= 0) return { validPaise: 0, amountErr: "Enter an amount above zero" };
    if (transfer && parsed > transfer.total) {
      return { validPaise: 0, amountErr: "Amount exceeds suggested transfer" };
    }
    return { validPaise: parsed, amountErr: "" };
  } catch {
    return {
      validPaise: 0,
      amountErr: amountStr.trim() ? "Enter up to 2 decimals" : "Enter an amount",
    };
  }
}
