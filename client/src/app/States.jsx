import { useId, useState } from "react";
import Link from "next/link";
import {
  Avatar,
  Button,
  CalloutBanner,
  Card,
  Empty,
  Field,
  Icon,
  ListSkeleton,
  M3eConnectedChoices,
  M3eSegmentedChoices,
  MorphLoader,
  StatusBadge,
} from "../design-system/components/Button.jsx";
export function States({ calm = false }) {
  const errId = useId();
  const [groupVal, setGroupVal] = useState("a");
  const [segVal, setSegVal] = useState("week");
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
          <h2>Live Blobatar avatars</h2>
          <small>Deterministic organic jelly faces generated from names</small>
          <div className="demo-grid">
            {["Ananya", "Kabir", "Meera", "Rohan", "Isha"].map((n) => (
              <div className="demo-person static-person" key={n}>
                <Avatar name={n} size={52} animate={calm ? false : "always"} />
                <b>{n}</b>
              </div>
            ))}
          </div>
          <m3e-divider />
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
          <h3>Connected button group</h3>
          <M3eConnectedChoices
            label="Connected options"
            value={groupVal}
            options={{ a: "Light", b: "Dark", c: "OLED" }}
            onChange={setGroupVal}
          />
          <h3>Segmented button</h3>
          <M3eSegmentedChoices
            label="Period"
            value={segVal}
            options={[
              ["day", "Day"],
              ["week", "Week"],
              ["month", "Month"],
            ]}
            onChange={setSegVal}
          />
          <m3e-search-bar clearable>
            <Icon name="search" slot="leading" />
            <input slot="input" aria-label="Search demo" placeholder="Search bills…" />
          </m3e-search-bar>
          <m3e-list variant="segmented" className="seg-list">
            <m3e-list-item>
              <Icon slot="leading" name="receipt_long" />
              Segmented list item
              <span slot="supporting-text">M3E rounded group surface</span>
              <b slot="trailing" className="num">₹420.00</b>
            </m3e-list-item>
          </m3e-list>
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
          <h2>Morphing loader & wavy progress</h2>
          <div className="actions">
            <MorphLoader label="Syncing" contained />
            <m3e-linear-progress-indicator
              variant="wavy"
              aria-label="Saving"
              indeterminate
            />
          </div>
        </Card>
        <Card>
          <h2>Skeleton loading (zero CLS)</h2>
          <ListSkeleton rows={3} />
          <m3e-divider />
          <h2>Callouts & banners</h2>
          <CalloutBanner variant="secondary" icon="info" label="External records">
            SplitStay records payments made outside the app.
          </CalloutBanner>
          <CalloutBanner variant="error" icon="error" label="Validation error">
            Exact split mismatch: ₹120.00 left to assign.
          </CalloutBanner>
          <CalloutBanner variant="tertiary" icon="wifi_off" label="Offline">
            Reconnect before saving changes.
          </CalloutBanner>
          <h2>Financial & chore states</h2>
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
            <StatusBadge tone="neg" icon="schedule">
              Overdue · Yesterday
            </StatusBadge>
            <StatusBadge tone="warn">Due today</StatusBadge>
          </div>
          <div className="split-preview num">
            Positive: Gets back ₹1,250.00 · Negative: Owes ₹640.50 · Zero: ₹0.00
          </div>
          <div className="actions">
            <Icon name="keyboard" />
            <span>Shortcuts: n new · / search · ? help</span>
          </div>
          <Empty icon="receipt_long">No expenses on this page</Empty>
        </Card>
      </div>
    </>
  );
}
