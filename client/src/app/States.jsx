import "../design-system/components/workspace-m3e.js";
import { useId, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useFeedback } from "../design-system/components/Feedback.jsx";
import { tryPaise } from "../lib/format.js";
import { Avatar, Button, Card, Field, Icon } from "../design-system/components/Button.jsx";
import { M3eConnectedChoices, M3eSegmentedChoices } from "../design-system/components/Controls.jsx";
import { StatesLedgerAndFeedback } from "./StateGalleryExtra.jsx";

const SAMPLE_KPIS = [
  { icon: "payments", label: "This month", value: "₹18,450.00", meta: "+₹2,140 vs prev month" },
  { icon: "account_balance_wallet", label: "Your share", value: "₹4,612.50", meta: "Equal across 4 flatmates" },
  { icon: "schedule", label: "Pending", value: "1", meta: "₹1,250.00 awaiting confirm" },
  { icon: "task_alt", label: "Chores done", value: "8 / 10", meta: "2 due this week" },
];

const SAMPLE_LEDGER = [
  { id: "1", icon: "shopping_cart", title: "Fresh groceries", who: "Paid by Ananya", date: "Yesterday", amount: "₹1,480.00", tone: "pos", status: "Confirmed" },
  { id: "2", icon: "bolt", title: "Electricity bill", who: "Paid by Kabir", date: "21 Dec", amount: "₹3,200.00", tone: "warn", status: "Pending" },
  { id: "3", icon: "wifi", title: "Fiber internet", who: "Paid by Meera", date: "18 Dec", amount: "₹999.00", tone: "neg", status: "Disputed" },
];

export function States({ calm: motionDisabled = false, showDemo }) {
  const notify = useFeedback();
  const calm = useReducedMotion() || motionDisabled;
  const [amount, setAmount] = useState("-1");
  const invalid = !(tryPaise(amount) > 0);
  const [pressed, setPressed] = useState("");
  const [search, setSearch] = useState("");
  const [groupVal, setGroupVal] = useState("light");
  const [segVal, setSegVal] = useState("week");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const errId = useId();
  const rows = SAMPLE_LEDGER.filter((row) =>
    [row.title, row.who, row.status].some((value) =>
      value.toLowerCase().includes(search.trim().toLowerCase()),
    ),
  );

  async function copySampleUpi() {
    try {
      await navigator.clipboard.writeText("ananya@okaxis");
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      setCopiedUpi(false);
    }
  }

  return (
    <div className="gallery-stack">
      <div className="line intro">
        <div>
          <h1>Interface states</h1>
          <small>Try the controls with sample data. Nothing here changes your flat.</small>
        </div>
        <div className="action-row">
          {showDemo && <Link href="/demo">Open demo</Link>}
          <Link href="/households">Back to app</Link>
        </div>
      </div>

      <section className="gallery-section" aria-label="Theme colours">
        <h2>Theme colours</h2>
        <div className="kpi-grid">
          {["primary", "secondary", "tertiary", "error"].map((role) => (
            <div
              key={role}
              className="kpi-pad"
              style={{
                background: "var(--md-sys-color-" + role + ")",
                color: "var(--md-sys-color-on-" + role + ")",
                borderRadius: "var(--radius-md)",
              }}
            >
              <b>{role[0].toUpperCase() + role.slice(1)}</b>
              <span>₹1,250.00</span>
            </div>
          ))}
        </div>
      </section>

      <section className="gallery-section" aria-label="KPI summary tiles">
        <div className="line">
          <h2>KPI ledger tiles</h2>
          <small>Unified surface with tabular figures</small>
        </div>
        <div className="kpi-grid">
          {SAMPLE_KPIS.map((item) => (
            <m3e-card key={item.label} variant="filled" className="kpi-card">
              <div className="kpi-pad">
                <div className="kpi-head">
                  <span className="kpi-icon"><Icon name={item.icon} /></span>
                  <small>{item.label}</small>
                </div>
                <b className="kpi-val num">{item.value}</b>
                <span className="kpi-meta">{item.meta}</span>
              </div>
            </m3e-card>
          ))}
        </div>
      </section>

      <div className="grid">
        <Card>
          <div className="gallery-section">
            <div>
              <h2>Profile &amp; avatars</h2>
              <small>Deterministic jelly faces generated from names</small>
            </div>
            <div className="gallery-profile-row">
              <div className="actions">
                <Avatar name="Ananya" size={48} />
                <div className="profile-hero-info">
                  <b>Ananya Sharma</b>
                  <span className="meta-row">
                    <span className="status-inline pos"><span className="status-dot" aria-hidden="true" />UPI ready</span>
                    <span className="meta-item profile-upi-handle">ananya@okaxis</span>
                  </span>
                </div>
              </div>
              <Button type="button" variant="outlined" icon={copiedUpi ? "check" : "content_copy"} onClick={copySampleUpi}>
                {copiedUpi ? "Copied" : "Copy UPI ID"}
              </Button>
            </div>
            <div className="demo-grid">
              {["Ananya", "Kabir", "Meera", "Rohan", "Isha"].map((n) => (
                <div className="demo-person static-person" key={n}>
                  <Avatar name={n} size={48} />
                  <b>{n}</b>
                </div>
              ))}
            </div>
          </div>

          <m3e-divider />

          <div className="gallery-section">
            <h2>Actions &amp; controls</h2>
            <div className="choices" aria-label="Notification examples">
              <Button variant="tonal" onClick={() => notify("Expense saved")}>Success snackbar</Button>
              <Button variant="outlined" onClick={() => notify("Waiting for the receiver", "warning")}>Warning snackbar</Button>
              <Button variant="outlined" onClick={() => notify("Couldn’t save. Your draft is still here.", "error")}>Error snackbar</Button>
            </div>
            <div className="choices">
              {["filled", "tonal", "outlined", "text", "elevated"].map((variant) => (
                <Button type="button" key={variant} variant={variant} onClick={() => setPressed(variant)}>
                  {variant}
                </Button>
              ))}
              <Button disabled>Disabled</Button>
            </div>
            <small role="status">{pressed ? "Last button pressed · " + pressed : "Try a button style"}</small>
            <div className="chip-rail">
              <m3e-filter-chip selected>Selected</m3e-filter-chip>
              <m3e-filter-chip>Default</m3e-filter-chip>
              <m3e-filter-chip disabled>Disabled</m3e-filter-chip>
            </div>
            <div>
              <h3>Connected button group</h3>
              <M3eConnectedChoices label="Connected options" value={groupVal} options={{ light: "Light", dark: "Dark", oled: "OLED" }} onChange={setGroupVal} />
            </div>
            <div>
              <h3>Segmented button</h3>
              <M3eSegmentedChoices label="Period" value={segVal} options={[["day", "Day"], ["week", "Week"], ["month", "Month"]]} onChange={setSegVal} />
            </div>
            <Field>Expense<input placeholder="Enter a description" /></Field>
            <m3e-form-field error={invalid} variant="outlined">
              <label slot="label" htmlFor={errId}>Amount (₹)</label>
              <input id={errId} value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" aria-invalid={invalid} aria-describedby={invalid ? errId + "-error" : undefined} />
              {invalid && <span slot="error" id={errId + "-error"}>Enter an amount above zero with up to two decimal places</span>}
            </m3e-form-field>
          </div>
        </Card>
        <StatesLedgerAndFeedback rows={rows} totalCount={SAMPLE_LEDGER.length} search={search} onSearch={setSearch} showDemo={showDemo} />
      </div>

      <div className="gallery-footer">
        {showDemo && <Link href="/demo">Open demo</Link>}
        <Button variant="text" icon="arrow_upward" onClick={() => window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" })}>
          Jump to top
        </Button>
      </div>
    </div>
  );
}
