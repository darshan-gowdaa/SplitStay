import { Button } from "../../design-system/components/Button.jsx";
import { rupees } from "../../lib/format.js";
export function Payments({ flat, user, name, save, busy }) {
  return (
    <>
      <h2>Suggested transfers</h2>
      {!flat.transfers.length && <p>All settled</p>}
      {flat.transfers.map(({ payer, receiver, total }) => (
        <section key={payer + receiver}>
          {name(payer)} owes {name(receiver)} {rupees(total)}
          {payer === user.id && (
            <Button
              disabled={
                busy ||
                flat.payments.some(
                  (p) =>
                    p.payer === payer &&
                    p.receiver === receiver &&
                    p.status === "pending",
                )
              }
              onClick={() => save("payments", { receiver, total })}
            >
              Record payment
            </Button>
          )}
        </section>
      ))}
      <h2>Payment history</h2>
      {flat.payments.map((p) => (
        <section key={p._id}>
          {name(p.payer)} to {name(p.receiver)} · {rupees(p.total)} · {p.status}
          {p.receiver === user.id && p.status === "pending" && (
            <article>
              {["confirmed", "rejected"].map((status) => (
                <Button
                  key={status}
                  disabled={busy}
                  onClick={() => save("payments", { status }, p._id)}
                >
                  {status === "confirmed" ? "Confirm" : "Reject"}
                </Button>
              ))}
            </article>
          )}
        </section>
      ))}
    </>
  );
}
