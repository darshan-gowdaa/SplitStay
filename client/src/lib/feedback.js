import { preferences } from "../design-system/tokens/theme.js";
let context;
/** Start audio during a user gesture so a later server response can play it. */
export function unlock() {
  if (!window.AudioContext) return;
  context ??= new AudioContext();
  if (context.state === "suspended") context.resume().catch(() => {});
}
export function feedback(preview = false) {
  const settings = preferences();
  if (!preview && settings.haptics) navigator.vibrate?.(18);
  if (!context || (!preview && !settings.sound)) return;
  for (const [i, freq] of [523.25, 783.99].entries()) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    const at = context.currentTime + i * 0.09;
    tone.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.055, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.23);
    tone.connect(gain).connect(context.destination);
    tone.start(at);
    tone.stop(at + 0.24);
  }
}
export function notice({ path, data, method }) {
  const [, , collection, , action] = path.split("/");
  const kind =
    action === "discussion"
      ? "discussion"
      : action === "recurrence"
        ? "monthly"
        : collection;
  if (kind === "settlements") {
    if (data.status === "confirmed")
      return ["check_circle", "Receiver confirmed · balances updated"];
    if (data.status === "rejected")
      return ["cancel", "Rejected · balances unchanged"];
    return ["schedule", "Recorded · waiting for the receiver"];
  }
  if (method === "DELETE")
    return [
      "delete",
      kind === "members" ? "Member removed" : "Expense deleted",
    ];
  return [
    "check_circle",
    {
      expenses: "Expense saved",
      chores: method === "PATCH" ? "Chore completed" : "Chore assigned",
      "shopping-items":
        method === "PATCH"
          ? "Purchase split equally"
          : "Added to shopping list",
      discussion: data.resolve ? "Dispute resolved" : "Comment saved",
      monthly: {
        start: "Monthly repeat scheduled",
        stop: "Repeat stopped",
        generate: "Bill posted",
      }[data.action],
    }[kind] || "Saved",
  ];
}
