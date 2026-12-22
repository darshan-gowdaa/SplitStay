import { useState } from "react";
import {
  Card,
  Field,
  Empty,
  Icon,
} from "../../design-system/components/Button.jsx";
import { rupees } from "../../lib/format.js";
export function Trends({ report, hidden }) {
  const months = Object.keys(report.months).sort().reverse();
  const [chosen, set] = useState("");
  const month = months.includes(chosen) ? chosen : months[0];
  const total = report.months[month];
  return (
    <Card>
      <div className="line">
        <h2>Shared spending</h2>
        <Icon name="monitoring" />
      </div>
      {hidden ? (
        <Empty icon="visibility_off">Dashboard amounts hidden</Empty>
      ) : !month ? (
        <Empty icon="bar_chart">Add expenses to see monthly totals.</Empty>
      ) : (
        <>
          <Field>
            Month
            <select value={month} onChange={(e) => set(e.target.value)}>
              {months.map((m) => (
                <option key={m} value={m}>
                  {new Date(m + "-01").toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })}
                </option>
              ))}
            </select>
          </Field>
          <strong className="total">{rupees(total)}</strong>
          {report.categories[month].map(([category, value]) => (
            <div key={month + category}>
              <div className="line">
                <b>{category}</b>
                <span>
                  {rupees(value)} · {Math.round((100 * value) / total)}%
                </span>
              </div>
              <m3e-linear-progress-indicator
                aria-label={category}
                value={(100 * value) / total}
              />
            </div>
          ))}
          <small>
            Includes disputed expenses. Payments between flatmates are excluded.
          </small>
        </>
      )}
    </Card>
  );
}
