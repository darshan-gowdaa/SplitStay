import { Suspense, lazy, memo, useState } from "react";
import { useCopy } from "../design-system/components/Feedback.jsx";
import {
  Avatar,
  Brand,
  Button,
  Card,
  Icon,
  ListSkeleton,
  StatusBadge,
  StatusInline,
} from "../design-system/components/Button.jsx";
import { balanceLabel, whatsappUrl } from "../lib/format.js";
import { UpiCard } from "./UpiCard.jsx";
import { PinboardCard } from "./PinboardCard.jsx";

const Statement = lazy(() =>
  import("../features/dashboard/Statement.jsx").then((m) => ({
    default: m.Statement,
  })),
);

function MemberRoster({
  flat,
  members,
  user,
  admin,
  busy,
  amount,
  invite,
  hasInvite,
  save,
  copyText,
  onRemove,
}) {
  const [copied, setCopied] = useState(false);
  return (
    <Card className="work-card flat-roster-card">
      <div className="line card-head">
        <div className="work-heading-title">
          <span className="work-heading-icon"><Icon name="group" /></span>
          <div>
            <h2>Members ({members.length})</h2>
            <small>{flat.name} household roster</small>
          </div>
        </div>
        {hasInvite && <StatusInline tone="pos">Invite active</StatusInline>}
      </div>
      <div className="ledger-list grouped-rows">
        {members.map((m) => {
          const mBal = flat.balances?.[m.uid] ?? 0;
          const hasPending = flat.payments.some(
            (p) => p.status === "pending" && (p.payer === m.uid || p.receiver === m.uid),
          );
          const hasChores = flat.chores.some((c) => !c.done && c.uid === m.uid);
          const blocked = mBal !== 0 || hasPending || hasChores;
          return (
            <div className="ledger-row" key={m.uid}>
              <Avatar name={m.name} size={36} />
              <div className="ledger-row-main">
                <div className="member-title-row">
                  <b className="item-title">{m.name}</b>
                  <StatusBadge tone={m.role === "admin" ? "pos" : "neutral"}>
                    {m.role === "admin" ? "Admin" : "Member"}
                  </StatusBadge>
                </div>
                <div className="meta-row">
                  {m.upiId && <span className="meta-item upi-handle">{m.upiId}</span>}
                  <span className="meta-item mobile-only num">{balanceLabel(mBal, amount)}</span>
                </div>
              </div>
              <div className="ledger-row-end member-end">
                <span className="desktop-only num member-bal">{balanceLabel(mBal, amount)}</span>
                {admin && m.uid !== user.id && (
                  <Button
                    variant="outlined"
                    disabled={busy || blocked}
                    title={blocked ? "Settle balance, payments and chores before removing" : "Remove " + m.name}
                    onClick={() => onRemove(m)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {admin && (
        <div className="invite-box">
          <h3>Invite flatmates</h3>
          <div className="action-row">
            <Button icon="person_add" disabled={busy} onClick={() => save("invites", {})}>
              {hasInvite ? "Replace invite" : "New invite"}
            </Button>
            {hasInvite && (
              <Button variant="outlined" icon="link_off" disabled={busy} onClick={() => save("invites", undefined, undefined, undefined, "DELETE")}>
                Revoke invite
              </Button>
            )}
          </div>
          {invite?.code && (
            <div className="invite-code">
              <div>
                <small>Share with flatmates (valid 24 hours)</small>
                <code>{invite.code}</code>
              </div>
              <div className="action-row">
                <Button variant="tonal" icon={copied ? "check" : "content_copy"} onClick={() => copyText(invite.code, setCopied)}>
                  {copied ? "Copied" : "Copy code"}
                </Button>
                <a className="action-link" href={whatsappUrl(`Join ${flat.name} on SplitStay. Invite code: ${invite.code}`)} target="_blank" rel="noopener noreferrer">
                  <Brand name="whatsapp" />Share on WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export const MembersView = memo(function MembersView({
  flat,
  members,
  currentMember,
  user,
  admin,
  busy,
  invite,
  path,
  name,
  hidden,
  amount,
  save,
  onRemove,
}) {
  const copyText = useCopy();
  const hasInvite = Boolean(invite?.code || flat.hasInvite);
  return (
    <div className="workbench flat-workbench">
      <MemberRoster flat={flat} members={members} user={user} admin={admin} busy={busy} amount={amount} invite={invite} hasInvite={hasInvite} save={save} copyText={copyText} onRemove={onRemove} />
      <div className="side-stack">
        <UpiCard currentMember={currentMember} userId={user.id} busy={busy} save={save} copyText={copyText} />
        <PinboardCard flat={flat} userId={user.id} admin={admin} busy={busy} save={save} />
      </div>
      <Suspense fallback={<Card><ListSkeleton rows={2} /></Card>}>
        <Statement flat={flat} name={name} path={path} hidden={hidden} amount={amount} />
      </Suspense>
    </div>
  );
});
