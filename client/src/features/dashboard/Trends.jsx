import { useState } from "react";
import {
  Card,
  Field,
  Empty,
  Icon,
} from "../../design-system/components/Button.jsx";
import { rupees, monthLabel } from "../../lib/format.js";
export function Trends({ report, hidden }) {
  const months = Object.keys(report.months || {}).sort().reverse();
  const [chosen, setChosen] = useState("");
  const month = months.includes(chosen) ? chosen : months[0];
  const idx = months.indexOf(month);
  const total = report.months[month] || 0;
  const prevTotal = idx >= 0 && months[idx + 1] ? report.months[months[idx + 1]] : null;
  const delta = prevTotal !== null ? total - prevTotal : null;
  return (
    <Card>
      <div className="line">
        <h2>Shared spending</h2>
        <Icon name="monitoring" />
      </div>
      {hidden ? (
        <Empty icon="visibility_off">Amounts hidden (discreet mode)</Empty>
      ) : !month ? (
        <Empty icon="bar_chart">Add expenses to see monthly totals.</Empty>
      ) : (
        <>
          <Field>
            Month
            <select value={month} onChange={(e) => setChosen(e.target.value)}>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </Field>
          <div>
            <strong className="total num">{rupees(total)}</strong>
            {delta !== null && (
              <small className="num">
                {delta === 0
                  ? "Same as previous month"
                  : delta > 0
                    ? rupees(delta) + " more than previous month"
                    : rupees(Math.abs(delta)) + " less than previous month"}
              </small>
            )}
          </div>
          {(report.categories[month] || []).map(([category, value]) => {
            const pct = total > 0 ? Math.round((100 * value) / total) : 0;
            return (
              <div key={month + category}>
                <div className="line">
                  <b>{category}</b>
                  <span className="num">
                    {rupees(value)} · {pct}%
                  </span>
                </div>
                <m3e-linear-progress-indicator
                  aria-label={category}
                  value={pct}
                />
              </div>
            );
          })}
          <small>
            Includes disputed expenses. Payments between flatmates are excluded.
          </small>
        </>
      )}
    </Card>
  );
}
