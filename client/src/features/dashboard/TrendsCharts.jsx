import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { M3eSelect } from "../../design-system/components/Controls.jsx";
import { monthLabel, rupees } from "../../lib/format.js";

export function CategoryBreakdown({ months, month, onSelectMonth, total, delta, data }) {
  return (
    <>
      <M3eSelect
        label="Month"
        value={month}
        options={months.map((m) => ({ value: m, label: monthLabel(m) }))}
        onChange={onSelectMonth}
      />
      <div className="chart-summary">
        <strong className="total num">{rupees(total)}</strong>
        {delta !== null && (
          <small
            className={
              "status-inline num " + (delta === 0 ? "neutral" : delta > 0 ? "neg" : "pos")
            }
          >
            <span className="status-dot" aria-hidden="true" />
            {delta === 0
              ? "No change vs prev month"
              : delta > 0
                ? "+" + rupees(delta) + " vs prev month"
                : "-" + rupees(Math.abs(delta)) + " vs prev month"}
          </small>
        )}
      </div>
      <div
        className="chart-box"
        role="img"
        aria-label={`Category spending breakdown for ${monthLabel(month)}, total ${rupees(total)}`}
      >
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={54} outerRadius={82} paddingAngle={2} isAnimationActive={false}>
              {data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
            </Pie>
            <Tooltip formatter={(val) => rupees(Number(val))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="ledger-list">
        {data.map((item) => (
          <div className="ledger-row-stack share-bar" key={month + item.name}>
            <div className="line">
              <span className="actions">
                <span className="legend-dot" style={{ background: item.color }} aria-hidden="true" />
                <b>{item.name}</b>
              </span>
              <span className="num">{rupees(item.value)} · {item.pct}%</span>
            </div>
            <div className="share-bar-track" aria-hidden="true">
              <div className="share-bar-fill" style={{ width: Math.max(2, item.pct) + "%", background: item.color }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function MonthlyBreakdown({ data, avg, peak }) {
  return (
    <>
      <div className="chart-summary">
        <div>
          <small>Average / month</small>
          <strong className="num">{rupees(avg)}</strong>
        </div>
        {peak && (
          <div>
            <small>Highest ({peak.month})</small>
            <strong className="num">{rupees(peak.total)}</strong>
          </div>
        )}
      </div>
      <div className="chart-box" role="img" aria-label={`Monthly shared spending bar chart, average ${rupees(avg)}`}>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fill: "currentColor", fontSize: 12 }} />
            <YAxis tickFormatter={(v) => "₹" + Math.round(v / 100)} width={58} tick={{ fill: "currentColor", fontSize: 11 }} />
            <Tooltip formatter={(val) => [rupees(Number(val)), "Shared spend"]} labelFormatter={(_, items) => items?.[0]?.payload?.month || ""} />
            <Bar dataKey="total" fill="var(--brand)" radius={[8, 8, 0, 0]} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="ledger-list">
        {[...data].reverse().map((m) => (
          <div className="ledger-row" key={m.month}>
            <span>{m.month}</span>
            <b className="num">{rupees(m.total)}</b>
          </div>
        ))}
      </div>
    </>
  );
}

export function MemberBreakdown({ data, grandTotal }) {
  return (
    <>
      <div className="chart-summary">
        <div>
          <small>Total logged</small>
          <strong className="num">{rupees(grandTotal)}</strong>
        </div>
        {data[0] && (
          <div>
            <small>Top payer</small>
            <strong className="num">{data[0].name} · {rupees(data[0].value)}</strong>
          </div>
        )}
      </div>
      <div className="chart-box" role="img" aria-label={`Expenses paid by each member, total ${rupees(grandTotal)}`}>
        <ResponsiveContainer width="100%" height={Math.max(180, data.length * 42)}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
            <XAxis type="number" tickFormatter={(v) => "₹" + Math.round(v / 100)} tick={{ fill: "currentColor", fontSize: 11 }} />
            <YAxis type="category" dataKey="name" width={64} tick={{ fill: "currentColor", fontSize: 12 }} />
            <Tooltip formatter={(val) => [rupees(Number(val)), "Paid"]} />
            <Bar dataKey="value" radius={[0, 8, 8, 0]} isAnimationActive={false}>
              {data.map((m) => <Cell key={m.name} fill={m.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="ledger-list">
        {data.map((m) => {
          const pct = grandTotal > 0 ? Math.round((100 * m.value) / grandTotal) : 0;
          return (
            <div className="ledger-row" key={m.name}>
              <span className="actions">
                <span className="legend-dot" style={{ background: m.color }} aria-hidden="true" />
                <span>{m.name}</span>
              </span>
              <b className="num">{rupees(m.value)} · {pct}%</b>
            </div>
          );
        })}
      </div>
    </>
  );
}
