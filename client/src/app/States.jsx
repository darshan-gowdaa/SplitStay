import { useId } from "react";
import Link from "next/link";
import {
  Button,
  Card,
  Icon,
  Field,
  Empty,
  StatusBadge,
} from "../design-system/components/Button.jsx";
export function States() {
  const errId = useId();
  return (
    <>
      <div className="line intro">
        <div>
          <small>Fixture gallery · no live user data</small>
          <h1>Interface states</h1>
        </div>
        <Link href="/households">Back to app</Link>
      </div>
      <div className="grid">
        <Card>
          <h2>Actions & controls</h2>
          <div className="choices">
            {["filled", "tonal", "outlined", "text", "elevated"].map(
              (variant) => (
                <Button type="button" key={variant} variant={variant}>
                  {variant}
                </Button>
              ),
            )}
            <Button disabled>Disabled</Button>
          </div>
          <div className="choices">
            <m3e-filter-chip selected>Selected chip</m3e-filter-chip>
            <m3e-filter-chip>Default chip</m3e-filter-chip>
            <m3e-filter-chip disabled>Disabled chip</m3e-filter-chip>
          </div>
          <Field>
            Expense
            <input placeholder="Enter a description" />
          </Field>
          <m3e-form-field error variant="outlined">
            <label slot="label" htmlFor={errId}>
              Amount (₹)
            </label>
            <input id={errId} defaultValue="-1" aria-invalid="true" />
            <span slot="error">Enter an amount above zero</span>
          </m3e-form-field>
          <h2>Loading & saving</h2>
          <div className="actions">
            <m3e-loading-indicator aria-label="Loading" />
            <m3e-linear-progress-indicator
              variant="wavy"
              aria-label="Saving"
              indeterminate
            />
          </div>
        </Card>
        <Card>
          <h2>Financial states</h2>
          <div className="choices">
            <StatusBadge tone="pos" icon="check_circle">
              Confirmed
            </StatusBadge>
            <StatusBadge tone="warn" icon="schedule">
              Pending
            </StatusBadge>
            <StatusBadge tone="neg" icon="cancel">
              Rejected
            </StatusBadge>
            <StatusBadge tone="pos" icon="done_all">
              All settled
            </StatusBadge>
          </div>
          <div className="split-preview num">
            Positive: Gets back ₹1,250.00 · Negative: Owes ₹640.50 · Zero: ₹0.00
          </div>
          <div className="inline-error">
            Exact split mismatch: ₹120.00 left to assign
          </div>
          <h2>Chore & household states</h2>
          <div className="choices">
            <StatusBadge tone="neg" icon="schedule">
              Overdue · Yesterday
            </StatusBadge>
            <StatusBadge tone="warn">Due today</StatusBadge>
            <StatusBadge tone="pos" icon="check_circle">
              Done
            </StatusBadge>
            <StatusBadge tone="neg" icon="chat">
              Disputed expense
            </StatusBadge>
          </div>
          <div className="actions">
            <Icon name="wifi_off" />
            <span>Offline · reconnect before saving</span>
          </div>
          <Empty icon="receipt_long">No expenses on this page</Empty>
        </Card>
      </div>
    </>
  );
}
