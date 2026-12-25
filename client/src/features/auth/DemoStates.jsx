import { useState } from "react";
import "@m3e/web/chips";
import "@m3e/web/expansion-panel";
import { Button, CalloutBanner, Empty, ListSkeleton, StatusBadge } from "../../design-system/components/Button.jsx";
import { M3eSelect } from "../../design-system/components/Controls.jsx";

const examples = [
  {
    value: "pending",
    label: "Payment pending",
    detail:
      "Meera recorded ₹1,500. Ananya can confirm it after checking her bank app.",
    tone: "warn",
    icon: "schedule",
  },
  {
    value: "confirmed",
    label: "Payment confirmed",
    detail:
      "Ananya confirmed receiving ₹1,500. The balance now includes this payment.",
    tone: "pos",
    icon: "done_all",
  },
  {
    value: "rejected",
    label: "Payment rejected",
    detail:
      "Ananya reported that she didn’t receive it. The balance stays the same.",
    tone: "neg",
    icon: "close",
  },
  {
    value: "disputed",
    label: "Bill disputed",
    detail:
      "Kabir questioned his share of Friday dinner. Open the bill to read the discussion.",
    tone: "neg",
    icon: "chat",
  },
  {
    value: "overdue",
    label: "Chore overdue",
    detail:
      "Kitchen duty was due yesterday. The assigned flatmate can mark it done.",
    tone: "warn",
    icon: "schedule",
  },
  {
    value: "settled",
    label: "All settled",
    detail: "Nobody in this flat owes money. Your balance is ₹0.00.",
    tone: "pos",
    icon: "done_all",
  },
  { value: "empty", label: "Empty household" },
  { value: "loading", label: "Loading" },
  { value: "offline", label: "Offline" },
  { value: "error", label: "Save failed" },
  {
    value: "success",
    label: "Saved",
    detail: "Sunday groceries was added to the ledger.",
    tone: "pos",
    icon: "check",
  },
];

export function DemoStates() {
  const [state, setState] = useState("pending");
  const example = examples.find((item) => item.value === state);
  return (
    <m3e-expansion-panel>
      <b slot="header">Preview app states</b>
      <div className="pad">
        <small>These examples don’t change the demo household.</small>
        <M3eSelect
          label="Example state"
          options={examples}
          value={state}
          onChange={setState}
        />
        <div aria-live="polite">
          {example.detail && (
            <div className="card-head-stack">
              <StatusBadge tone={example.tone} icon={example.icon}>
                {example.label}
              </StatusBadge>
              <p>{example.detail}</p>
            </div>
          )}
          {state === "loading" && <ListSkeleton rows={2} />}
          {state === "empty" && (
            <Empty icon="receipt_long">
              No bills yet. Add the first shared expense.
            </Empty>
          )}
          {state === "offline" && (
            <CalloutBanner variant="tertiary" label="Offline" icon="wifi_off">
              Reconnect before saving changes.
            </CalloutBanner>
          )}
          {state === "error" && (
            <CalloutBanner
              variant="error"
              label="Save failed"
              icon="error"
              action={
                <Button variant="tonal" onClick={() => setState("success")}>
                  Retry example
                </Button>
              }
            >
              Your draft is still here. Try saving again.
            </CalloutBanner>
          )}
        </div>
      </div>
    </m3e-expansion-panel>
  );
}
