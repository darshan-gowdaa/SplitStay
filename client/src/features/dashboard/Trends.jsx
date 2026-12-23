import { useMemo, useState } from "react";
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
import {
  Card,
  Empty,
  Icon,
  M3eSegmentedChoices,
  M3eSelect,
} from "../../design-system/components/Button.jsx";
import { rupees, monthLabel } from "../../lib/format.js";

const CHART_COLORS = [
  "#255cba",
  "#4c6d8e",
  "#538a5d",
  "#8e5a4f",
  "#986b2e",
  "#66659e",
  "#7b7e87",
];

function shortMonth(ym) {
  if (!/^\d{4}-\d{2}$/.test(ym)) return ym;
  return new Date(ym + "-01T12:00:00Z").toLocaleDateString("en-IN", {
    month: "short",
    timeZone: "UTC",
  });
}

export function Trends({ report, flat, hidden }) {
  const months = useMemo(
    () => Object.keys(report?.months || {}).sort().reverse(),
    [report],
  );
  const [chosen, setChosen] = useState("");
  const [view, setView] = useState("categories");
  const month = months.includes(chosen) ? chosen : months[0];
  const idx = months.indexOf(month);
  const total = report?.months?.[month] || 0;
  const prevTotal =
    idx >= 0 && months[idx + 1] ? report.months[months[idx + 1]] : null;
  const delta = prevTotal !== null ? total - prevTotal : null;

  const categoryData = useMemo(
    () =>
      (report?.categories?.[month] || []).map(([name, value], i) => ({
        name,
        value,
        pct: total > 0 ? Math.round((100 * value) / total) : 0,
        color: CHART_COLORS[i % CHART_COLORS.length],
      })),
    [report, month, total],
  );

  const monthlyData = useMemo(
    () =>
      [...months]
        .reverse()
        .slice(-6)
        .map((m) => ({
          label: shortMonth(m),
          month: monthLabel(m),
          total: report.months[m] || 0,
        })),
    [months, report],
  );

  const monthlyAvg = monthlyData.length
    ? Math.round(
        monthlyData.reduce((sum, m) => sum + m.total, 0) / monthlyData.length,
      )
    : 0;
  const peakMonth = monthlyData.reduce(
    (best, cur) => (cur.total > (best?.total || 0) ? cur : best),
    null,
  );

  const memberData = useMemo(() => {
    const memberTotals = new Map();
    for (const m of flat?.members || []) memberTotals.set(m.uid, 0);
    for (const e of flat?.expenses || []) {
      memberTotals.set(e.payer, (memberTotals.get(e.payer) || 0) + (e.total || 0));
    }
    return [...memberTotals.entries()]
      .map(([uid, value], i) => ({
        name: flat?.members?.find((m) => m.uid === uid)?.name || "Former",
        value,
        color: CHART_COLORS[i % CHART_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [flat]);

  const membersGrandTotal = memberData.reduce((sum, m) => sum + m.value, 0);

  return (
    <Card>
      <div className="line">
        <h2>Shared spending</h2>
        <Icon name="monitoring" />
      </div>
      {hidden ? (
        <Empty icon="visibility_off">Amounts hidden (discreet mode)</Empty>
      ) : !month ? (
        <Empty icon="bar_chart">Add expenses to see monthly totals</Empty>
      ) : (
        <>
          <M3eSegmentedChoices
            label="Spending view"
            value={view}
            options={[
              { value: "categories", label: "Categories", icon: "pie_chart" },
              { value: "monthly", label: "Monthly", icon: "bar_chart" },
              { value: "members", label: "Members", icon: "group" },
            ]}
            onChange={setView}
          />

          {view === "categories" && (
            <>
              <M3eSelect
                label="Month"
                value={month}
                options={months.map((m) => ({ value: m, label: monthLabel(m) }))}
                onChange={setChosen}
              />
              <div className="chart-summary">
                <strong className="total num">{rupees(total)}</strong>
                {delta !== null && (
                  <small
                    className={
                      "status-inline num " +
                      (delta === 0 ? "neutral" : delta > 0 ? "neg" : "pos")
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
                aria-label={
                  "Category spending breakdown for " +
                  monthLabel(month) +
                  ", total " +
                  rupees(total)
                }
              >
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={54}
                      outerRadius={82}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {categoryData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => rupees(Number(val))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="ledger-list">
                {categoryData.map((item) => (
                  <div className="ledger-row-stack share-bar" key={month + item.name}>
                    <div className="line">
                      <span className="actions">
                        <span
                          className="legend-dot"
                          style={{ background: item.color }}
                          aria-hidden="true"
                        />
                        <b>{item.name}</b>
                      </span>
                      <span className="num">
                        {rupees(item.value)} · {item.pct}%
                      </span>
                    </div>
                    <div className="share-bar-track" aria-hidden="true">
                      <div
                        className="share-bar-fill"
                        style={{
                          width: Math.max(2, item.pct) + "%",
                          background: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === "monthly" && (
            <>
              <div className="chart-summary">
                <div>
                  <small>Average / month</small>
                  <strong className="num">{rupees(monthlyAvg)}</strong>
                </div>
                {peakMonth && (
                  <div>
                    <small>Highest ({peakMonth.month})</small>
                    <strong className="num">{rupees(peakMonth.total)}</strong>
                  </div>
                )}
              </div>
              <div
                className="chart-box"
                role="img"
                aria-label={
                  "Monthly shared spending bar chart, average " +
                  rupees(monthlyAvg)
                }
              >
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={monthlyData}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "currentColor", fontSize: 12 }}
                    />
                    <YAxis
                      tickFormatter={(v) => "₹" + Math.round(v / 100)}
                      width={58}
                      tick={{ fill: "currentColor", fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(val) => [rupees(Number(val)), "Shared spend"]}
                      labelFormatter={(_, items) =>
                        items?.[0]?.payload?.month || ""
                      }
                    />
                    <Bar
                      dataKey="total"
                      fill="var(--brand)"
                      radius={[8, 8, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="ledger-list">
                {[...monthlyData].reverse().map((m) => (
                  <div className="ledger-row" key={m.month}>
                    <span>{m.month}</span>
                    <b className="num">{rupees(m.total)}</b>
                  </div>
                ))}
              </div>
            </>
          )}

          {view === "members" && (
            <>
              <div className="chart-summary">
                <div>
                  <small>Total logged</small>
                  <strong className="num">{rupees(membersGrandTotal)}</strong>
                </div>
                {memberData[0] && (
                  <div>
                    <small>Top payer</small>
                    <strong className="num">
                      {memberData[0].name} · {rupees(memberData[0].value)}
                    </strong>
                  </div>
                )}
              </div>
              <div
                className="chart-box"
                role="img"
                aria-label={
                  "Expenses paid by each member, total " +
                  rupees(membersGrandTotal)
                }
              >
                <ResponsiveContainer
                  width="100%"
                  height={Math.max(180, memberData.length * 42)}
                >
                  <BarChart
                    data={memberData}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
                  >
                    <XAxis
                      type="number"
                      tickFormatter={(v) => "₹" + Math.round(v / 100)}
                      tick={{ fill: "currentColor", fontSize: 11 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={64}
                      tick={{ fill: "currentColor", fontSize: 12 }}
                    />
                    <Tooltip formatter={(val) => [rupees(Number(val)), "Paid"]} />
                    <Bar
                      dataKey="value"
                      radius={[0, 8, 8, 0]}
                      isAnimationActive={false}
                    >
                      {memberData.map((m) => (
                        <Cell key={m.name} fill={m.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="ledger-list">
                {memberData.map((m) => {
                  const pct =
                    membersGrandTotal > 0
                      ? Math.round((100 * m.value) / membersGrandTotal)
                      : 0;
                  return (
                    <div className="ledger-row" key={m.name}>
                      <span className="actions">
                        <span
                          className="legend-dot"
                          style={{ background: m.color }}
                          aria-hidden="true"
                        />
                        <span>{m.name}</span>
                      </span>
                      <b className="num">
                        {rupees(m.value)} · {pct}%
                      </b>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <small>
            Includes disputed expenses · transfers between flatmates excluded
          </small>
        </>
      )}
    </Card>
  );
}
