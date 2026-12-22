import { Statement } from "../features/dashboard/Statement.jsx";
import { Button } from "../design-system/components/Button.jsx";
import { Chores } from "../features/chores/Chores.jsx";
import { Expenses } from "../features/expenses/Expenses.jsx";
import { Payments } from "../features/settlements/Payments.jsx";
import { rupees } from "../lib/format.js";
import { useSearchParams } from "react-router";
export function Flat({ flat, user, path, run, busy, code }) {
  const [params, go] = useSearchParams();
  const tab = params.get("tab") || "Home";
  const page = Number(params.get("page") || 0);
  const admin = flat.members[0].uid === user.id;
  const name = (id) =>
    flat.members.find((m) => m.uid === id)?.name || "Former member";
  const save = (kind, data, id, done) =>
    run({
      path: path + "/" + kind + (id ? "/" + id : ""),
      data,
      method: id ? (data ? "PATCH" : "DELETE") : "POST",
      done,
    });
  const props = { flat, user, name, save, busy, admin };
  const balance = flat.balances[user.id];
  return (
    <>
      <h1>{flat.name}</h1>
      <nav>
        {["Home", "Bills", "Settle", "Chores", "Flat"].map((t) => (
          <Button
            key={t}
            aria-pressed={tab === t}
            variant={t === tab ? "filled" : "tonal"}
            onClick={() => go({ tab: t })}
          >
            <span aria-hidden="true" className="material-symbols-rounded">
              {
                {
                  Home: "home",
                  Bills: "receipt_long",
                  Settle: "handshake",
                  Chores: "task_alt",
                  Flat: "group",
                }[t]
              }
            </span>
            {t}
          </Button>
        ))}
      </nav>
      {tab === "Home" && (
        <>
          <section className="balance">
            <span className="material-symbols-rounded" aria-hidden="true">
              account_balance_wallet
            </span>
            {balance < 0 ? "You owe" : balance ? "You get back" : "All settled"}
            <strong>{rupees(Math.abs(balance))}</strong>
            <Button variant="tonal" onClick={() => go({ tab: "Bills" })}>
              View expenses
            </Button>
          </section>
          <h2>My chores</h2>
          {!flat.chores.some((c) => !c.done && c.uid === user.id) && (
            <p>No chores on this page</p>
          )}
          {flat.chores
            .filter((c) => !c.done && c.uid === user.id)
            .map((c) => (
              <p key={c._id}>
                {c.title} · {c.due}
              </p>
            ))}
          <h2>Recent activity</h2>
          {flat.activity.map((a, i) => (
            <p className="event" key={i}>
              <span className="material-symbols-rounded" aria-hidden="true">
                history
              </span>
              {a}
            </p>
          ))}
        </>
      )}
      {tab === "Chores" && <Chores {...props} />}
      {tab === "Bills" && <Expenses {...props} />}
      {tab === "Settle" && <Payments {...props} />}
      {tab === "Flat" && (
        <>
          <Statement flat={flat} name={name} path={path} />
          {flat.members.map((m) => (
            <section key={m.uid}>
              {m.name} · {m.role} · {rupees(flat.balances[m.uid])}
              {admin && m.uid !== user.id && (
                <Button
                  variant="outlined"
                  onClick={() =>
                    confirm("Remove member?") &&
                    save("members", undefined, m.uid)
                  }
                >
                  Remove
                </Button>
              )}
            </section>
          ))}
          {admin && (
            <Button onClick={() => save("invites", {})}>New invite</Button>
          )}
          {code && (
            <p>
              Valid for 24 hours <code>{code}</code>
            </p>
          )}
        </>
      )}
      {tab !== "Flat" && (
        <article>
          {page > 0 && (
            <Button onClick={() => go({ tab, page: page - 1 })}>
              Previous
            </Button>
          )}
          {flat.more && (
            <Button onClick={() => go({ tab, page: page + 1 })}>Next</Button>
          )}
        </article>
      )}
    </>
  );
}
