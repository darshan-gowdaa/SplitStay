import { preferences } from "../design-system/tokens/theme.js";
let context;
/** Start audio during a user gesture so a later server response can play it. */
export function unlock() {
  if (typeof window === "undefined" || !window.AudioContext) return;
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume().catch(() => {});
}
/**
 * Original synthesized SplitStay audio cues (never imitates bank/UPI sounds).
 * Disabled by default; only played after server confirmation.
 */
const CUES = {
  confirmed: [
    [523.25, 0, 0.22],
    [783.99, 0.09, 0.26],
  ],
  save: [[659.25, 0, 0.14]],
  chore: [
    [587.33, 0, 0.12],
    [880.0, 0.07, 0.16],
  ],
  shopping: [[698.46, 0, 0.11]],
  delete: [
    [493.88, 0, 0.12],
    [392.0, 0.08, 0.16],
  ],
  warning: [[349.23, 0, 0.18]],
};
export function feedback(kind = "confirmed", preview = false) {
  if (typeof window === "undefined") return;
  const settings = preferences();
  if (!preview && settings.haptics && typeof navigator !== "undefined")
    navigator.vibrate?.(kind === "confirmed" ? [16, 24, 16] : 16);
  if (!context || (!preview && !settings.sound)) return;
  const notes = CUES[kind] || CUES.save;
  const vol = Math.max(0, Math.min(1, (settings.volume ?? 60) / 100));
  const peak = 0.08 * vol;
  if (peak <= 0.0001) return;
  for (const [freq, offset, dur] of notes) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    const at = context.currentTime + offset;
    tone.type = "sine";
    tone.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    tone.connect(gain).connect(context.destination);
    tone.start(at);
    tone.stop(at + dur + 0.02);
  }
}
/** Return [icon, label, soundKind|null] for a confirmed API mutation. */
export function notice({ path, data = {}, method }) {
  const [, , collection, , action] = String(path || "").split("/");
  const kind =
    action === "discussion"
      ? "discussion"
      : action === "recurrence"
        ? "monthly"
        : collection;
  if (kind === "settlements") {
    if (action === "proof") return ["check_circle", "Payment screenshot attached", "save"];
    if (method === "DELETE")
      return ["delete", "Pending payment cancelled", "delete"];
    if (data?.status === "confirmed")
      return ["check_circle", "Receiver confirmed · balances updated", "confirmed"];
    if (data?.status === "rejected")
      return ["cancel", "Rejected · balances unchanged", null];
    return ["schedule", "Recorded · waiting for the receiver", null];
  }
  if (kind === "invites") {
    if (method === "DELETE")
      return ["link_off", "Invite code revoked", null];
    return ["person_add", "New invite ready · valid 24 hours", null];
  }
  if (kind === "notes") {
    if (method === "DELETE") return ["delete", "Notice deleted", "delete"];
    if (method === "PATCH")
      return ["check_circle", data?.pinned ? "Notice pinned" : "Notice unpinned", "save"];
    return ["check_circle", "Notice posted", "save"];
  }
  if (kind === "members" && method === "PATCH")
    return ["check_circle", "UPI ID updated", "save"];
  if (method === "DELETE")
    return [
      "delete",
      kind === "members"
        ? "Member removed"
        : kind === "chores"
          ? "Chore deleted"
          : kind === "shopping-items"
            ? "Shopping item removed"
            : "Expense deleted",
      "delete",
    ];
  if (kind === "expenses") return ["check_circle", "Expense saved", "save"];
  if (kind === "chores")
    return action === "completion"
      ? ["check_circle", "Chore completed", "chore"]
      : method === "PATCH"
        ? ["check_circle", "Chore updated", "save"]
      : ["task_alt", "Chore assigned", "save"];
  if (kind === "shopping-items")
    return method === "PATCH"
      ? ["check_circle", "Purchase split equally", "save"]
      : ["shopping_cart", "Added to shopping list", "shopping"];
  if (kind === "discussion")
    return data?.resolve
      ? ["check_circle", "Dispute resolved", "save"]
      : ["chat", "Comment saved", null];
  if (kind === "monthly")
    return [
      "event_repeat",
      {
        start: "Monthly repeat scheduled",
        stop: "Repeat stopped",
        generate: "Bill posted",
      }[data?.action] || "Updated",
      data?.action === "generate" ? "save" : null,
    ];
  return ["check_circle", "Saved", "save"];
}
