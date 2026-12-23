export const rupees = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    (Number.isFinite(n) ? n : 0) / 100,
  );
export const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Kolkata" });
/** Strictly parse non-negative INR decimal string (max 2 decimal places) to integer paise. */
export function paise(value) {
  const clean = String(value ?? "").trim();
  if (!/^\d+(\.\d{1,2})?$/.test(clean))
    throw new Error("Enter a valid amount with up to 2 decimal places");
  const [whole, fraction = ""] = clean.split(".");
  const total = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(total))
    throw new Error("Amount is too large");
  return total;
}
/** Safe parser for live previews; returns integer paise or null. */
export function tryPaise(value) {
  try {
    return paise(value);
  } catch {
    return null;
  }
}
/** Format YYYY-MM-DD safely in UTC noon so negative offsets never shift the day. */
export function friendlyDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || "";
  const now = today();
  if (iso === now) return "Today";
  const nowMs = Date.parse(now + "T12:00:00Z");
  const isoMs = Date.parse(iso + "T12:00:00Z");
  const diff = Math.round((isoMs - nowMs) / 86400000);
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return new Date(isoMs).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
/** Format YYYY-MM safely without timezone rollover. */
export function monthLabel(ym) {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym || "";
  return new Date(ym + "-01T12:00:00Z").toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
export const EXPENSE_CATEGORIES = [
  "Groceries",
  "Rent",
  "Utilities",
  "Internet",
  "Dining",
  "Home",
  "Shopping",
  "Subscriptions",
  "Maintenance",
  "Water",
  "Gas",
  "Other",
];
export const CATEGORY_ICONS = {
  Groceries: "shopping_basket",
  Dining: "restaurant",
  Home: "chair",
  Internet: "wifi",
  Rent: "apartment",
  Utilities: "bolt",
  Shopping: "shopping_cart",
  Subscriptions: "subscriptions",
  Maintenance: "build",
  Water: "water_drop",
  Gas: "local_fire_department",
  Other: "receipt_long",
};
export function categoryIcon(category) {
  return CATEGORY_ICONS[category] || "receipt_long";
}
/** Single source of truth for human-readable net balance text. */
export function balanceLabel(value, format = rupees) {
  if (!value) return "All settled";
  return value > 0
    ? "Gets back " + format(value)
    : "Owes " + format(Math.abs(value));
}
/** Copy text to clipboard safely and trigger temporary confirmation state. */
export async function copyText(text, onCopied) {
  try {
    await navigator.clipboard.writeText(text);
    onCopied(true);
    setTimeout(() => onCopied(false), 2000);
    return true;
  } catch {
    onCopied(false);
    return false;
  }
}
/** Build a safe pre-filled WhatsApp share URL (opens WhatsApp directly). */
export function whatsappUrl(text) {
  return "https://wa.me/?text=" + encodeURIComponent(String(text || ""));
}
