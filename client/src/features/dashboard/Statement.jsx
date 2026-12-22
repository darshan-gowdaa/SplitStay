import { useState } from "react";
import "@m3e/web/expansion-panel";
import { Button, Icon } from "../../design-system/components/Button.jsx";
import {
  balanceLabel,
  copyText,
  today,
  monthLabel,
  rupees,
} from "../../lib/format.js";
export function Statement({ flat, name, path, hidden, amount }) {
  const [copied, setCopied] = useState(false);
  const { months = {}, pending = 0, disputed = 0 } = flat.report || {};
  const keys = Object.keys(months).sort().reverse();
  const max = Math.max(1, ...Object.values(months));
  function copySummary() {
    const lines = [
      `SplitStay — ${flat.name} (${today()})`,
      ...flat.members.map(
        (m) => `${m.name}: ${balanceLabel(flat.balances?.[m.uid] ?? 0, rupees)}`,
      ),
    ];
    if (flat.transfers.length) {
      lines.push("", "Suggested transfers:");
      for (const t of flat.transfers) {
        lines.push(`• ${name(t.payer)} → ${name(t.receiver)}: ${rupees(t.total)}`);
      }
    }
    copyText(lines.join("\n"), setCopied);
  }
  return (
    <m3e-expansion-panel className="statement-panel">
      <div slot="header">
        <Icon name="description" /> Spending & move-out statement
      </div>
      <div className="pad statement">
        <h2>Move-out statement · {today()}</h2>
        <small>
          {pending} pending payments excluded · {disputed} disputed expenses
          included
        </small>
        {flat.members.map((m) => {
          const bal = flat.balances?.[m.uid] ?? 0;
          return (
            <div className="line" key={m.uid}>
              <b>{m.name}</b>
              <span className="num">
                {bal === 0
                  ? "All settled"
                  : bal < 0
                    ? "Owes " + amount(Math.abs(bal))
                    : "Receives " + amount(bal)}
              </span>
            </div>
          );
        })}
        {flat.transfers.length > 0 && (
          <>
            <m3e-divider />
            <h3>Final transfers</h3>
            {flat.transfers.map((t) => (
              <div className="line" key={t.payer + t.receiver}>
                <span>
                  {name(t.payer)} pays {name(t.receiver)}
                </span>
                <b className="num">{amount(t.total)}</b>
              </div>
            ))}
          </>
        )}
        <m3e-divider />
        <h3>Shared spending by month</h3>
        {!keys.length ? (
          <small>No expenses recorded yet.</small>
        ) : hidden ? (
          <small>Amounts hidden while discreet mode is on.</small>
        ) : (
          keys.map((month) => (
            <div key={month}>
              <div className="line">
                <span>{monthLabel(month)}</span>
                <b className="num">{amount(months[month])}</b>
              </div>
              <m3e-linear-progress-indicator
                aria-label={monthLabel(month)}
                value={(100 * months[month]) / max}
              />
            </div>
          ))
        )}
        <div className="choices">
          <a
            className="dl-link"
            href={"/api/" + path + "/expenses.csv"}
            download
          >
            <Icon name="download" />
            Download CSV
          </a>
          <Button
            variant="outlined"
            icon={copied ? "check" : "content_copy"}
            onClick={copySummary}
          >
            {copied ? "Copied" : "Copy summary"}
          </Button>
          <Button variant="tonal" icon="print" onClick={() => window.print()}>
            Print statement
          </Button>
        </div>
      </div>
    </m3e-expansion-panel>
  );
}
