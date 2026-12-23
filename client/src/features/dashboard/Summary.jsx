import { useState } from "react";
import { motion } from "motion/react";
import {
  Action,
  Button,
  Card,
} from "../../design-system/components/Button.jsx";
import { HouseArt } from "../../app/HouseArt.jsx";
import { monthLabel, today } from "../../lib/format.js";
import styles from "./Summary.module.css";

export function Summary({
  flat,
  user,
  amount,
  hidden,
  go,
  toggle,
  calm,
  name,
}) {
  const [details, setDetails] = useState(false);
  const balance = flat.balances[user.id];
  const account = flat.breakdown[user.id];
  const label =
    balance < 0 ? "You owe" : balance > 0 ? "You get back" : "All settled";
  const transfers = flat.transfers.filter(
    (t) => t.payer === user.id || t.receiver === user.id,
  );
  const people = transfers.map((t) =>
    name(t.payer === user.id ? t.receiver : t.payer),
  );
  const direction = balance < 0 ? "To " : "From ";
  const note =
    people.length > 0
      ? direction +
        people.slice(0, 2).join(people.length > 2 ? ", " : " and ") +
        (people.length > 2 ? " and " + (people.length - 2) + " more" : "")
      : flat.transfers.length
        ? "Your share is settled"
        : "No outstanding balances";
  return (
    <div className="bento-top">
      <Card className="hero">
        <div className="hero-layout">
          <div className="money">
            <div className="hero-label-row">
              <span className="hero-kicker">{label}</span>
              <Action
                icon={hidden ? "visibility_off" : "visibility"}
                label={hidden ? "Show amounts" : "Hide amounts"}
                onClick={toggle}
              />
              <Action
                label="Balance breakdown"
                icon="calculate"
                onClick={() => setDetails(true)}
              />
            </div>
            <motion.strong
              className="num hero-amount"
              key={String(hidden) + balance}
              initial={calm ? false : { y: 4 }}
              animate={{ y: 0 }}
            >
              {amount(Math.abs(balance))}
            </motion.strong>
            <small className="hero-sub">{note}</small>
          </div>
          <div className="hero-art-slot" aria-hidden="true">
            <HouseArt />
          </div>
        </div>
        <div className="hero-cta">
          <Button icon="add" onClick={() => go({ tab: "Bills", add: "1" })}>
            Add expense
          </Button>
          <Button variant="tonal" onClick={() => go({ tab: "Settle" })}>
            Settle up
          </Button>
        </div>
      </Card>
      <MonthCard
        report={flat.report}
        amount={amount}
        go={go}
        calm={calm}
        hidden={hidden}
      />
      {details && (
        <m3e-dialog
          open
          dismissible
          aria-label="Balance breakdown"
          close-label="Close breakdown"
          onclosed={() => setDetails(false)}
        >
          <h2 slot="header">Balance breakdown</h2>
          <div className={styles.details}>
            <small>All bills and confirmed payments in {flat.name}</small>
            {[
              ["Bills you paid", account.paid],
              ["Your share", -account.share],
              ["Payments you sent", account.sent],
              ["Payments you received", -account.received],
            ].map(([title, value]) => (
              <div className="line" key={title}>
                <span>{title}</span>
                <b className="num">
                  {value > 0 ? "+ " : value < 0 ? "− " : ""}
                  {amount(Math.abs(value))}
                </b>
              </div>
            ))}
            <m3e-divider />
            <div className="line">
              <b>{label}</b>
              <strong className="num">{amount(Math.abs(balance))}</strong>
            </div>
            <small>
              Pending and rejected payments don’t change your balance.
            </small>
          </div>
          <div slot="actions" className="actions">
            <Button variant="text" onClick={() => setDetails(false)}>
              Close
            </Button>
            <Button onClick={() => go({ tab: "Settle" })}>View payments</Button>
          </div>
        </m3e-dialog>
      )}
    </div>
  );
}

function MonthCard({ report, amount, go, calm, hidden }) {
  const current = today().slice(0, 7);
  const months = [...new Set([current, ...Object.keys(report.months)])].sort();
  const [chosen, setChosen] = useState(current);
  const month = months.includes(chosen) ? chosen : current;
  const index = months.indexOf(month);
  const total = report.months[month] || 0;
  const share = report.shares[month] || 0;
  const count = report.counts[month] || 0;
  const pct = total ? Math.round((share / total) * 100) : 0;
  return (
    <Card className={styles.month}>
      <div className="line">
        <h2>{monthLabel(month)}</h2>
        <div className={styles.arrows}>
          <Action
            label="Previous month with bills"
            icon="chevron_left"
            disabled={index === 0}
            onClick={() => setChosen(months[index - 1])}
          />
          <Action
            label="Next month"
            icon="chevron_right"
            disabled={index === months.length - 1}
            onClick={() => setChosen(months[index + 1])}
          />
        </div>
      </div>
      <div aria-live="polite" className={styles.values}>
        <div>
          <small>Flat spending</small>
          <strong className="num">{amount(total)}</strong>
        </div>
        <div>
          <small>Your share</small>
          <strong className="num">{amount(share)}</strong>
        </div>
      </div>
      <div className={styles.track} aria-hidden="true">
        <motion.div
          initial={false}
          animate={{ scaleX: hidden || !total ? 0 : share / total }}
          transition={
            calm
              ? { duration: 0 }
              : { type: "spring", stiffness: 240, damping: 30 }
          }
        />
      </div>
      <div className="line">
        <small>
          {!count
            ? "No bills this month"
            : hidden
              ? "Amounts hidden"
              : pct + "% is yours"}
        </small>
        {count ? (
          <Button variant="text" onClick={() => go({ tab: "Bills", month })}>
            View {count} {count === 1 ? "bill" : "bills"}
          </Button>
        ) : (
          <Button variant="text" onClick={() => go({ tab: "Bills", add: "1" })}>
            Add a bill
          </Button>
        )}
      </div>
    </Card>
  );
}
