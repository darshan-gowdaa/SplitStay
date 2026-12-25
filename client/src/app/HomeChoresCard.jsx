import {
  Action,
  Button,
  Card,
  Empty,
  Icon,
} from "../design-system/components/Button.jsx";
import { Progress } from "../design-system/components/Motion.jsx";
import { friendlyDate } from "../lib/format.js";

export function HomeChoresCard({ tasks, active, busy, save, go }) {
  return (
    <Card className="work-card home-chores-card">
      <div className="line card-head">
        <div>
          <h2>My chores</h2>
          <small>
            {active.length ? active.length + " remaining on this page" : "Nothing due right now"}
          </small>
        </div>
        <Action label="Open chores" icon="arrow_forward" onClick={() => go({ tab: "Chores" })} />
      </div>
      {tasks.length > 0 && (
        <Progress label="Chores completed" value={(100 * (tasks.length - active.length)) / tasks.length} />
      )}
      {!active.length ? (
        <Empty icon="task_alt" action={<Button variant="text" onClick={() => go({ tab: "Chores" })}>View schedule</Button>}>
          Nothing due on this page
        </Empty>
      ) : (
        <>
          <div className="ledger-list">
            {active.slice(0, 3).map((c) => (
              <div className="ledger-row" key={c._id} data-optimistic={c.isOptimistic ? "true" : undefined}>
                <span className="ledger-row-icon">
                  <Icon name="task_alt" />
                </span>
                <div className="ledger-row-main">
                  <b className="item-title">{c.title}</b>
                  <small>{friendlyDate(c.due)}</small>
                </div>
                <div className="ledger-row-end">
                  <Action label={"Complete " + c.title} disabled={busy} icon="check" onClick={() => save("chores", {}, c._id)} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}
