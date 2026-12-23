import { Suspense, lazy, memo, useRef } from "react";
import { useInView } from "motion/react";
import { Harmony } from "../features/dashboard/Harmony.jsx";
import { Summary } from "../features/dashboard/Summary.jsx";
import { Action, Avatar, Button, Card, Empty, Icon, ListSkeleton } from "../design-system/components/Button.jsx";
import { categoryIcon, friendlyDate } from "../lib/format.js";
import { HomeChoresCard } from "./HomeChoresCard.jsx";

const Trends = lazy(() => import("../features/dashboard/Trends.jsx").then((m) => ({ default: m.Trends })));

function DeferredTrends(props) {
  const section = useRef(null);
  const visible = useInView(section, { once: true, margin: "160px" });
  const placeholder = <Card><ListSkeleton rows={3} /></Card>;
  return (
    <div ref={section}>
      {visible ? <Suspense fallback={placeholder}><Trends {...props} /></Suspense> : placeholder}
    </div>
  );
}

function shareDelta(expense, userId, amount) {
  const myPart = expense.parts?.find((p) => p.id === userId)?.amount ?? 0;
  if (expense.payer === userId) {
    const lent = expense.total - myPart;
    return lent <= 0 ? { label: "Only you", tone: "neutral" } : { label: "You lent " + amount(lent), tone: "pos" };
  }
  return myPart > 0 ? { label: "You owe " + amount(myPart), tone: "neg" } : { label: "Not involved", tone: "neutral" };
}

export const HomeView = memo(function HomeView({ props, page, go, toggleAmounts, showSpending, showChores, showActivity }) {
  const { flat, user, name, save, busy, calm, hidden, amount } = props;
  const tasks = (flat.chores || []).filter((c) => c.uid === user.id);
  const active = tasks.filter((c) => !c.done).sort((a, b) => a.due.localeCompare(b.due));
  const review = flat.payments.find((p) => p.receiver === user.id && p.status === "pending");
  const pinnedNote = (flat.notes || []).find((n) => n.pinned);

  return (
    <div className="bento-dashboard">
      {pinnedNote && (
        <m3e-callout variant="secondary" shape="rounded" className="callout-box">
          <Icon slot="icon" name="push_pin" />
          <span slot="label">Pinned by {pinnedNote.author}</span>
          <span>{pinnedNote.text}</span>
        </m3e-callout>
      )}
      <Summary {...props} go={go} calm={calm} toggle={toggleAmounts} />
      {review && (
        <div className="review-payment">
          <Avatar name={name(review.payer)} size={36} />
          <div>
            <b>{name(review.payer)} recorded {amount(review.total)}</b>
            <small>Check that you received it before confirming.</small>
          </div>
          <Button variant="tonal" onClick={() => go({ tab: "Settle", page, review: review._id })}>Review</Button>
        </div>
      )}
      <div className={showChores ? "bento-main" : "side-stack"}>
        <Card>
          <div className="line card-head">
            <div>
              <h2>Recent expenses</h2>
              <small>Latest shared bills in {flat.name}</small>
            </div>
            <Action label="View all expenses" icon="arrow_forward" onClick={() => go({ tab: "Bills" })} />
          </div>
          {!flat.expenses.length ? (
            <Empty icon="receipt_long" action={<Button variant="tonal" icon="add" onClick={() => go({ tab: "Bills", add: "1" })}>Add expense</Button>}>
              No shared bills logged yet
            </Empty>
          ) : (
            <div className="ledger-list">
              {flat.expenses.slice(0, 4).map((e) => {
                const delta = shareDelta(e, user.id, amount);
                return (
                  <button type="button" className="ledger-row ledger-row-button" key={e._id} onClick={() => go({ tab: "Bills", bill: e._id })}>
                    <span className="ledger-row-icon"><Icon name={categoryIcon(e.category)} /></span>
                    <div className="ledger-row-main">
                      <b className="item-title">{e.title}</b>
                      <div className="meta-row">
                        <span className="meta-item">{name(e.payer)}</span>
                        <span className="meta-item">{friendlyDate(e.date)}</span>
                      </div>
                    </div>
                    <div className="ledger-row-end row-amount">
                      <b className="num">{amount(e.total)}</b>
                      <small className={"delta-" + delta.tone}>{delta.label}</small>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </Card>
        {showChores && <HomeChoresCard tasks={tasks} active={active} busy={busy} save={save} go={go} />}
      </div>
      {(showSpending || showActivity) && (
        <div className="bento-main">
          {showSpending && <DeferredTrends report={flat.report} flat={flat} hidden={hidden} />}
          <div className="side-stack">
            <Harmony flat={flat} calm={calm} />
            {showActivity && (
              <Card>
                <div className="line card-head">
                  <h2>Recent activity</h2>
                  <Icon name="history" />
                </div>
                {!flat.activity.length ? (
                  <Empty icon="history">No activity yet</Empty>
                ) : (
                  <div className="ledger-list activity-list">
                    {flat.activity.slice(0, 6).map((a, i) => (
                      <div className="ledger-row ledger-row-compact" key={i}>
                        <span className="ledger-row-icon icon-subtle"><Icon name="history" /></span>
                        <span className="event-copy">{a}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
});
