import { memo } from "react";
import { motion } from "motion/react";
import { Brand, Button, Icon, StatusBadge } from "../../design-system/components/Button.jsx";
import { categoryIcon, friendlyDate, rupees, today, whatsappUrl } from "../../lib/format.js";
import { DiscussionForm } from "./DiscussionForm.jsx";

const MotionPanel = motion.create("m3e-expansion-panel");

export const ExpenseCard = memo(function ExpenseCard({
  expense: e,
  flatName,
  name,
  userId,
  admin,
  busy,
  amount,
  open,
  calm,
  save,
  onEdit,
  onDuplicate,
  onDelete,
}) {
  const canEdit = admin || e.creator === userId;
  const shareSummary = `${flatName} bill: ${e.title} — ${rupees(e.total)} paid by ${name(e.payer)} (${friendlyDate(e.date)})${e.disputed ? " [Disputed]" : ""}`;

  return (
    <MotionPanel className="bills-expense-card" open={open} layout={calm ? false : "position"}>
      <div slot="header">
        <div className="row">
          <span className="tile">
            <Icon name={e.disputed ? "chat" : e.next ? "event_repeat" : categoryIcon(e.category)} />
          </span>
          <div className="row-main">
            <b>{e.title}</b>
            <small className="meta-row">
              {e.disputed && (
                <span className="meta-item status-inline neg">
                  <span className="status-dot" aria-hidden="true" />Disputed
                </span>
              )}
              {!e.disputed && e.next && (
                <span className="meta-item status-inline pos">
                  <span className="status-dot" aria-hidden="true" />Monthly
                </span>
              )}
              <span className="meta-item">{name(e.payer)} paid</span>
              <span className="meta-item num">{friendlyDate(e.date)}</span>
            </small>
          </div>
          <b className="num">{amount(e.total)}</b>
        </div>
      </div>
      <div className="pad">
        <div className="meta-row">
          <StatusBadge tone="neutral" icon={categoryIcon(e.category)}>{e.category}</StatusBadge>
          <StatusBadge tone="neutral">Split: {e.mode}</StatusBadge>
          {e.disputed && <StatusBadge tone="neg" icon="chat">Disputed</StatusBadge>}
          {e.next && <StatusBadge tone="pos" icon="event_repeat">Next due {friendlyDate(e.next)}</StatusBadge>}
        </div>
        {e.note && <p className="comment-line">{e.note}</p>}
        <div className="ledger-list">
          {e.parts.map((p) => (
            <div className="ledger-row" key={p.id}>
              <span>{name(p.id)}</span>
              <b className="num">{amount(p.amount)}</b>
            </div>
          ))}
        </div>
        <div className="discussion-block">
          <h3>Discussion ({e.comments.length})</h3>
          {e.comments.map((line, i) => <p className="comment-line" key={i}>{line}</p>)}
          <DiscussionForm expenseId={e._id} disputed={e.disputed} canResolve={canEdit} save={save} busy={busy} />
        </div>
        <div className="action-row">
          <m3e-button variant="text" href={whatsappUrl(shareSummary)} target="_blank" rel="noopener noreferrer">
            <Brand slot="icon" name="whatsapp" />Share receipt
          </m3e-button>
          {canEdit && (
            <>
              <Button variant="outlined" icon="event_repeat" disabled={busy} onClick={() => save("monthly", { action: e.next ? "stop" : "start" }, e._id)}>
                {e.next ? "Stop monthly" : "Repeat monthly"}
              </Button>
              {e.next && (
                <Button disabled={e.next > today() || busy} onClick={() => save("monthly", { action: "generate", due: e.next }, e._id)}>
                  Post {e.next}
                </Button>
              )}
              <Button variant="outlined" icon="content_copy" disabled={busy} onClick={() => onDuplicate(e)}>Duplicate</Button>
              <Button variant="outlined" icon="edit" disabled={busy} onClick={() => onEdit(e)}>Edit</Button>
              <Button variant="tonal" icon="delete" disabled={busy} onClick={() => onDelete(e)}>Delete</Button>
            </>
          )}
        </div>
      </div>
    </MotionPanel>
  );
});
