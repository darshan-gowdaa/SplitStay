import { useMemo, useState } from "react";
import { Card, Empty, Icon } from "../../design-system/components/Button.jsx";
import { M3eSegmentedChoices } from "../../design-system/components/Controls.jsx";
import { monthLabel } from "../../lib/format.js";
import {
  CategoryBreakdown,
  MemberBreakdown,
  MonthlyBreakdown,
} from "./TrendsCharts.jsx";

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
    ? Math.round(monthlyData.reduce((sum, m) => sum + m.total, 0) / monthlyData.length)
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
            <CategoryBreakdown
              months={months}
              month={month}
              onSelectMonth={setChosen}
              total={total}
              delta={delta}
              data={categoryData}
            />
          )}
          {view === "monthly" && (
            <MonthlyBreakdown data={monthlyData} avg={monthlyAvg} peak={peakMonth} />
          )}
          {view === "members" && (
            <MemberBreakdown data={memberData} grandTotal={membersGrandTotal} />
          )}
          <small>
            Includes disputed expenses · transfers between flatmates excluded
            {view === "members" && flat?.more ? " · Members (current page)" : ""}
          </small>
        </>
      )}
    </Card>
  );
}
