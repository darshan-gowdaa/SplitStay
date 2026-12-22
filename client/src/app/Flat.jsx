import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Trends } from "../features/dashboard/Trends.jsx";
import { Harmony } from "../features/dashboard/Harmony.jsx";
import { Statement } from "../features/dashboard/Statement.jsx";
import { SettingsPanel } from "./Appearance.jsx";
import { motion } from "motion/react";
import { HouseArt } from "./HouseArt.jsx";
import {
  Button,
  Action,
  Card,
  Field,
  Icon,
  Avatar,
  Empty,
  ConfirmDialog,
  StatusBadge,
} from "../design-system/components/Button.jsx";
import { Chores } from "../features/chores/Chores.jsx";
import { Expenses } from "../features/expenses/Expenses.jsx";
import { Payments } from "../features/settlements/Payments.jsx";
import {
  balanceLabel,
  copyText,
  rupees,
  friendlyDate,
  categoryIcon,
} from "../lib/format.js";
import { springFor } from "../design-system/tokens/theme.js";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
const sections = {
  Home: "",
  Bills: "/expenses",
  Settle: "/settlements",
  Chores: "/chores",
  Flat: "/members",
  Settings: "/settings",
};
export function Flat({ flat, user, path, run, busy, invite, theme, calm }) {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();
  const [removeTarget, setRemoveTarget] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [upiDraft, setUpiDraft] = useState("");
  const [upiEditing, setUpiEditing] = useState(false);
  const gPending = useRef(false);
  const tab =
    Object.keys(sections).find((k) => pathname === "/" + path + sections[k]) ||
    "Home";
  function go({ tab: nextTab, ...filters }, options) {
    const query = new URLSearchParams(filters).toString();
    router[options?.replace ? "replace" : "push"](
      "/" + path + sections[nextTab] + (query ? "?" + query : ""),
    );
  }
  useEffect(() => {
    function onKey(e) {
      const tag = e.target?.tagName;
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(tag) ||
        e.target?.isContentEditable
      )
        return;
      const k = e.key.toLowerCase();
      if (gPending.current) {
        gPending.current = false;
        const map = { h: "Home", b: "Bills", s: "Settle", c: "Chores", f: "Flat" };
        if (map[k]) {
          e.preventDefault();
          router.push("/" + path + sections[map[k]]);
        }
        return;
      }
      if (k === "g") {
        gPending.current = true;
        setTimeout(() => {
          gPending.current = false;
        }, 1200);
      } else if (k === "n") {
        e.preventDefault();
        router.push("/" + path + sections.Bills + "?add=1");
      } else if (k === "/") {
        const box = document.querySelector('[data-search-input="true"]');
        if (box) {
          e.preventDefault();
          box.focus();
        }
      } else if (e.key === "?") {
        e.preventDefault();
        setShowKeys((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [path, router]);
  const page = Number(params.get("page") || 0);
  const members = flat.members || [];
  const currentMember = members.find((m) => m.uid === user.id);
  const admin = currentMember?.role === "admin";
  const name = (uid) =>
    members.find((m) => m.uid === uid)?.name || "Former member";
  function resource(kind, rid, method) {
    switch (kind) {
      case "discussion":
        return "expenses/" + rid + "/discussion";
      case "monthly":
        return "expenses/" + rid + "/recurrence";
      case "payments":
        return rid ? "settlements/" + rid : "settlements";
      case "shopping":
        return rid
          ? method === "DELETE"
            ? "shopping-items/" + rid
            : "shopping-items/" + rid + "/purchase"
          : "shopping-items";
      case "chores":
        return rid
          ? method === "DELETE"
            ? "chores/" + rid
            : "chores/" + rid + "/completion"
          : "chores";
      default:
        return kind + (rid ? "/" + rid : "");
    }
  }
  const save = (kind, data, rid, done, explicitMethod) => {
    const method = explicitMethod || (rid ? (data ? "PATCH" : "DELETE") : "POST");
    run({
      path: path + "/" + resource(kind, rid, method),
      data,
      method,
      done,
    });
  };
  const hidden = Boolean(theme?.prefs?.hideAmounts);
  const amount = (value) => (hidden ? "••••" : rupees(value));
  const props = { flat, user, name, save, busy, admin, hidden, amount };
  const balance = flat.balances?.[user.id] ?? 0;
  const tasks = (flat.chores || []).filter((c) => c.uid === user.id);
  const active = tasks.filter((c) => !c.done);
  const tabs = {
    Home: "home",
    Bills: "receipt_long",
    Settle: "handshake",
    Chores: "task_alt",
    Flat: "group",
    Settings: "tune",
  };
  function items() {
    return Object.entries(tabs).map(([title, icon]) => {
      const href = "/" + path + sections[title];
      return (
        <m3e-nav-item
          key={title}
          aria-label={title}
          href={href}
          selected={title === tab}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
              go({ tab: title });
            }
          }}
        >
          <Icon slot="icon" name={icon} />
          {title}
        </m3e-nav-item>
      );
    });
  }
  function shareDelta(e) {
    const myPart = e.parts?.find((p) => p.id === user.id)?.amount ?? 0;
    if (e.payer === user.id) {
      const lent = e.total - myPart;
      if (lent <= 0) return { label: "Only you", tone: "neutral" };
      return { label: "You lent " + amount(lent), tone: "pos" };
    }
    if (myPart > 0) return { label: "You owe " + amount(myPart), tone: "neg" };
    return { label: "Not involved", tone: "neutral" };
  }
  function copyCode(code) {
    copyText(code, setCopied);
  }
  const hasInvite = Boolean(invite?.code || flat.hasInvite);
  const showSpending = theme?.prefs?.showSpending !== false;
  const showChores = theme?.prefs?.showChores !== false;
  const showActivity = theme?.prefs?.showActivity !== false;
  return (
    <>
      <nav aria-label="Household">
        <m3e-nav-rail>{items()}</m3e-nav-rail>
        <m3e-nav-bar mode="compact">{items()}</m3e-nav-bar>
      </nav>
      <motion.div
        key={tab + page}
        initial={calm ? false : { y: 14, scale: 0.992 }}
        animate={{ y: 0, scale: 1 }}
        transition={springFor(theme?.prefs)}
      >
        <div className="line intro">
          <div>
            <Link className="mobile-switcher" href="/households">
              <Icon name="apartment" />
              {flat.name}
              <Icon name="expand_more" />
            </Link>
            <h1>
              {tab === "Home"
                ? "Hi, " + user.name
                : {
                    Bills: "Expenses",
                    Chores: "Chores",
                    Settle: "Settle up",
                    Flat: "Your flat",
                    Settings: "Settings",
                  }[tab] || flat.name}
            </h1>
          </div>
          {tab === "Home" && (
            <div className="actions">
              <div className="stack">
                {members.slice(0, 5).map((m) => (
                  <Avatar
                    key={m.uid}
                    name={m.name}
                    size={32}
                    animate={calm ? false : "hover"}
                  />
                ))}
              </div>
              <Action
                className="desktop-only"
                icon="keyboard"
                label="Keyboard shortcuts"
                onClick={() => setShowKeys(true)}
              />
            </div>
          )}
        </div>
        {tab === "Home" && (
          <>
            <Card className="hero">
              <HouseArt />
              <div className="money">
                <div className="actions">
                  <span>
                    {balance < 0
                      ? "You owe"
                      : balance > 0
                        ? "You get back"
                        : "All settled"}
                  </span>
                  <Action
                    icon={hidden ? "visibility_off" : "visibility"}
                    label={hidden ? "Show amounts" : "Hide amounts"}
                    onClick={() => theme?.update({ hideAmounts: !hidden })}
                  />
                </div>
                <motion.strong
                  className="num"
                  key={String(hidden) + balance}
                  initial={{ y: 6 }}
                  animate={{ y: 0 }}
                >
                  {amount(Math.abs(balance))}
                </motion.strong>
                <div className="actions">
                  <Button
                    icon="add"
                    onClick={() => go({ tab: "Bills", add: "1" })}
                  >
                    Add expense
                  </Button>
                  <Button variant="tonal" onClick={() => go({ tab: "Settle" })}>
                    Settle up
                  </Button>
                </div>
              </div>
            </Card>
            <div className="grid">
              <Card>
                <div className="line">
                  <h2>Recent expenses</h2>
                  <Action
                    label="View all expenses"
                    icon="arrow_forward"
                    onClick={() => go({ tab: "Bills" })}
                  />
                </div>
                {!flat.expenses.length && (
                  <Empty icon="receipt_long">
                    Your first shared bill will appear here.
                  </Empty>
                )}
                {flat.expenses.slice(0, 4).map((e) => {
                  const delta = shareDelta(e);
                  return (
                    <div className="row" key={e._id}>
                      <span className="tile">
                        <Icon name={categoryIcon(e.category)} />
                      </span>
                      <div className="row-main">
                        <b>{e.title}</b>
                        <small>
                          {name(e.payer)} paid · {friendlyDate(e.date)}
                        </small>
                      </div>
                      <div className="row-amount">
                        <b className="num">{amount(e.total)}</b>
                        <small className={"delta-" + delta.tone}>
                          {delta.label}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </Card>
              {showChores && (
                <Card>
                  <div className="line">
                    <h2>My chores</h2>
                    <Action
                      label="Open chores"
                      icon="arrow_forward"
                      onClick={() => go({ tab: "Chores" })}
                    />
                  </div>
                  {!active.length ? (
                    <Empty>Nothing due on this page</Empty>
                  ) : (
                    <>
                      <small>{active.length} remaining</small>
                      <m3e-linear-progress-indicator
                        aria-label="Chores completed"
                        variant="wavy"
                        value={
                          tasks.length
                            ? (100 * (tasks.length - active.length)) /
                              tasks.length
                            : 0
                        }
                      />
                    </>
                  )}
                  {active.slice(0, 3).map((c) => (
                    <div className="row" key={c._id}>
                      <span className="tile">
                        <Icon name="task_alt" />
                      </span>
                      <div className="row-main">
                        <b>{c.title}</b>
                        <small>{friendlyDate(c.due)}</small>
                      </div>
                      <Action
                        label={"Complete " + c.title}
                        disabled={busy}
                        icon="check"
                        onClick={() => save("chores", {}, c._id)}
                      />
                    </div>
                  ))}
                  {flat.report.pending > 0 && (
                    <Button
                      icon="payments"
                      variant="tonal"
                      onClick={() => go({ tab: "Settle" })}
                    >
                      Pending payments · {flat.report.pending}
                    </Button>
                  )}
                </Card>
              )}
            </div>
            {(showSpending || showActivity) && (
              <div className="grid">
                {showSpending && (
                  <Trends report={flat.report} flat={flat} hidden={hidden} />
                )}
                <div className="side-stack">
                  <Harmony flat={flat} calm={calm} />
                  {showActivity && (
                    <Card>
                      <h2>Recent activity</h2>
                      {!flat.activity.length && (
                        <Empty icon="history">No activity yet.</Empty>
                      )}
                      {flat.activity.slice(0, 8).map((a, i) => (
                        <div className="event" key={i}>
                          <Icon name="history" />
                          <span>{a}</span>
                        </div>
                      ))}
                    </Card>
                  )}
                </div>
              </div>
            )}
          </>
        )}
        {tab === "Chores" && <Chores {...props} />}
        {tab === "Bills" && (
          <Expenses
            {...props}
            add={params.has("add")}
            close={() => go({ tab: "Bills" }, { replace: true })}
          />
        )}
        {tab === "Settle" && <Payments {...props} />}
        {tab === "Settings" && <SettingsPanel theme={theme} fullPage />}
        {tab === "Flat" && (
          <>
            <Statement
              flat={flat}
              name={name}
              path={path}
              hidden={hidden}
              amount={amount}
            />
            <Card>
              <div className="line">
                <div>
                  <h2>My UPI ID</h2>
                  <small>
                    Shown when flatmates tap Pay via UPI so they get your QR code
                    & app links.
                  </small>
                </div>
                <Icon name="qr_code_2" />
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  save(
                    "members",
                    { upiId: upiDraft.trim() },
                    user.id,
                    () => setUpiEditing(false),
                    "PATCH",
                  );
                }}
              >
                <div className="inline-form">
                  <Field>
                    UPI ID (optional)
                    <input
                      name="upiId"
                      placeholder="name@okhdfcbank"
                      maxLength="120"
                      value={
                        upiEditing ? upiDraft : currentMember?.upiId || ""
                      }
                      onFocus={() => {
                        if (!upiEditing) {
                          setUpiDraft(currentMember?.upiId || "");
                          setUpiEditing(true);
                        }
                      }}
                      onChange={(e) => {
                        setUpiEditing(true);
                        setUpiDraft(e.target.value);
                      }}
                    />
                  </Field>
                  <Button icon="save" disabled={busy}>
                    Save UPI
                  </Button>
                </div>
              </form>
            </Card>
            <Card>
              <div className="line">
                <h2>Members ({members.length})</h2>
                {hasInvite && (
                  <StatusBadge tone="pos" icon="link">
                    Invite active
                  </StatusBadge>
                )}
              </div>
              {members.map((m) => {
                const mBal = flat.balances?.[m.uid] ?? 0;
                const hasPending = flat.payments.some(
                  (p) =>
                    p.status === "pending" &&
                    (p.payer === m.uid || p.receiver === m.uid),
                );
                const hasChores = flat.chores.some(
                  (c) => !c.done && c.uid === m.uid,
                );
                const blocked = mBal !== 0 || hasPending || hasChores;
                return (
                  <div className="row member" key={m.uid}>
                    <Avatar name={m.name} />
                    <div className="row-main">
                      <div className="actions">
                        <b>{m.name}</b>
                        <StatusBadge
                          tone={m.role === "admin" ? "pos" : "neutral"}
                        >
                          {m.role === "admin" ? "Admin" : "Member"}
                        </StatusBadge>
                      </div>
                      <small className="num">
                        {balanceLabel(mBal, amount)}
                        {m.upiId ? " · " + m.upiId : ""}
                      </small>
                    </div>
                    {admin && m.uid !== user.id && (
                      <Button
                        variant="outlined"
                        disabled={busy || blocked}
                        title={
                          blocked
                            ? "Settle balance, payments and chores before removing"
                            : "Remove " + m.name
                        }
                        onClick={() => setRemoveTarget(m)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                );
              })}
              {admin && (
                <div className="invite-box">
                  <div className="choices">
                    <Button
                      icon="person_add"
                      disabled={busy}
                      onClick={() => save("invites", {})}
                    >
                      {hasInvite ? "Replace invite" : "New invite"}
                    </Button>
                    {hasInvite && (
                      <Button
                        variant="outlined"
                        icon="link_off"
                        disabled={busy}
                        onClick={() => save("invites", undefined, undefined, undefined, "DELETE")}
                      >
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
                      <Button
                        variant="tonal"
                        icon={copied ? "check" : "content_copy"}
                        onClick={() => copyCode(invite.code)}
                      >
                        {copied ? "Copied" : "Copy"}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </Card>
          </>
        )}
        {!["Flat", "Settings"].includes(tab) && (page > 0 || flat.more) && (
          <div className="pager">
            {page > 0 && (
              <Button variant="outlined" onClick={() => go({ tab, page: page - 1 })}>
                Previous
              </Button>
            )}
            {flat.more && (
              <Button variant="tonal" onClick={() => go({ tab, page: page + 1 })}>
                Next page
              </Button>
            )}
          </div>
        )}
      </motion.div>
      {tab === "Bills" && !params.has("add") && (
        <div className="fab-wrap">
          <m3e-fab
            extended
            variant="primary-container"
            aria-label="Add expense"
            onClick={() => go({ tab: "Bills", add: "1" })}
          >
            <Icon name="add" />
            <span slot="label">Add expense</span>
          </m3e-fab>
        </div>
      )}
      {showKeys && (
        <m3e-dialog
          open
          dismissible
          close-label="Close shortcuts"
          onclosed={() => setShowKeys(false)}
          aria-label="Keyboard shortcuts"
        >
          <h2 slot="header">Keyboard shortcuts</h2>
          <div className="shortcut-list">
            {[
              ["n", "Add new expense"],
              ["/", "Focus expense search"],
              ["g then h", "Go to Home"],
              ["g then b", "Go to Bills"],
              ["g then s", "Go to Settle"],
              ["g then c", "Go to Chores"],
              ["g then f", "Go to Flat"],
              ["?", "Toggle this dialog"],
            ].map(([key, label]) => (
              <div className="line shortcut-row" key={key}>
                <kbd>{key}</kbd>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <div slot="actions">
            <Button onClick={() => setShowKeys(false)}>Done</Button>
          </div>
        </m3e-dialog>
      )}
      <ConfirmDialog
        open={Boolean(removeTarget)}
        title={"Remove " + (removeTarget?.name || "member") + "?"}
        body="Historical expenses stay intact, and the current invite code will be revoked."
        confirmLabel="Remove member"
        destructive
        busy={busy}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (removeTarget) save("members", undefined, removeTarget.uid);
        }}
      />
    </>
  );
}
