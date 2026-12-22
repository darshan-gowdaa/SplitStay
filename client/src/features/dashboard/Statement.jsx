import { Button } from "../../design-system/components/Button.jsx";
import { today, rupees } from "../../lib/format.js";
export function Statement({ flat, name, path }) {
  const { months, pending, disputed } = flat.report;
  const max = Math.max(1, ...Object.values(months));
  return (
    <details className="statement">
      <summary>Monthly spending & move-out statement</summary>
      <h2>Move-out · {today()}</h2>
      <p>
        {pending} pending payments excluded · {disputed} disputed expenses
        included
      </p>
      {flat.members.map((m) => (
        <p key={m.uid}>
          {m.name} · {flat.balances[m.uid] < 0 ? "owes" : "receives"}{" "}
          {rupees(Math.abs(flat.balances[m.uid]))}
        </p>
      ))}
      {flat.transfers.map((t) => (
        <p key={t.payer + t.receiver}>
          {name(t.payer)} pays {name(t.receiver)} {rupees(t.total)}
        </p>
      ))}
      <h2>Shared spending by month</h2>
      {Object.keys(months)
        .sort()
        .reverse()
        .map((month) => (
          <label key={month}>
            {month} · {rupees(months[month])}
            <meter max={max} value={months[month]} />
          </label>
        ))}
      <a href={"/api/" + path + "/expenses.csv"} download>
        Download expense CSV
      </a>
      <Button onClick={() => window.print()}>Print statement</Button>
    </details>
  );
}
