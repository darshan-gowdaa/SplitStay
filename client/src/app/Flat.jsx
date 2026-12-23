import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Harmony, computeHarmony } from "../features/dashboard/Harmony.jsx";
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
  BillsSkeleton,
  ChoresSkeleton,
  ListSkeleton,
  ProfileSkeleton,
  SettingsSkeleton,
  SettleSkeleton,
  StatusBadge,
} from "../design-system/components/Button.jsx";
import {
  balanceLabel,
  copyText,
  rupees,
  today,
  friendlyDate,
  categoryIcon,
} from "../lib/format.js";
const loadTrends = () => import("../features/dashboard/Trends.jsx");
const loadStatement = () => import("../features/dashboard/Statement.jsx");
const loadSettings = () => import("./Appearance.jsx");
const loadChores = () => import("../features/chores/Chores.jsx");
const loadExpenses = () => import("../features/expenses/Expenses.jsx");
const loadPayments = () => import("../features/settlements/Payments.jsx");
const loadProfile = () => import("../features/profile/Profile.jsx");
const Trends = lazy(() => loadTrends().then((m) => ({ default: m.Trends })));
const Statement = lazy(() =>
  loadStatement().then((m) => ({ default: m.Statement })),
);
const SettingsPanel = lazy(() =>
  loadSettings().then((m) => ({ default: m.SettingsPanel })),
);
const Chores = lazy(() => loadChores().then((m) => ({ default: m.Chores })));
const Expenses = lazy(() =>
  loadExpenses().then((m) => ({ default: m.Expenses })),
);
const Payments = lazy(() =>
  loadPayments().then((m) => ({ default: m.Payments })),
);
const Profile = lazy(() =>
  loadProfile().then((m) => ({ default: m.Profile })),
);
import { springFor } from "../design-system/tokens/theme.js";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
const sections = {
  Home: "",
  Bills: "/expenses",
  Settle: "/settlements",
  Chores: "/chores",
  Flat: "/members",
  Settings: "/settings",
  Profile: "/profile",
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
  const [noteDraft, setNoteDraft] = useState("");
  const gPending = useRef(false);
  const gTimer = useRef(null);
  const [, startTransition] = useTransition();
  const urlTab =
    Object.keys(sections).find((k) => pathname === "/" + path + sections[k]) ||
    "Home";
  const [navState, setNavState] = useState({ tab: null, from: pathname });
  const tab =
    navState.tab && navState.from === pathname ? navState.tab : urlTab;
  const go = useCallback(
    ({ tab: nextTab, ...filters }, options) => {
      setNavState({ tab: nextTab, from: pathname });
      const query = new URLSearchParams(filters).toString();
      const target =
        "/" + path + sections[nextTab] + (query ? "?" + query : "");
      startTransition(() => {
        router[options?.replace ? "replace" : "push"](target);
      });
    },
    [path, pathname, router],
  );
  useEffect(() => {
    const warm = () => {
      loadExpenses();
      loadPayments();
      loadChores();
      loadSettings();
      loadProfile();
      loadTrends();
      loadStatement();
    };
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(warm, { timeout: 2500 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timer = window.setTimeout(warm, 900);
    return () => window.clearTimeout(timer);
  }, []);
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
          go({ tab: map[k] });
        }
        return;
      }
      if (k === "g") {
        gPending.current = true;
        clearTimeout(gTimer.current);
        gTimer.current = setTimeout(() => {
          gPending.current = false;
        }, 1200);
      } else if (k === "n") {
        e.preventDefault();
        go({ tab: "Bills", add: "1" });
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
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(gTimer.current);
    };
  }, [go]);
  const page = Number(params.get("page") || 0);
  const members = useMemo(() => flat.members || [], [flat.members]);
  const memberMap = useMemo(
    () => new Map(members.map((m) => [m.uid, m])),
    [members],
  );
  const currentMember = memberMap.get(user.id);
  const admin = currentMember?.role === "admin";
  const name = (uid) => memberMap.get(uid)?.name || "Former member";
  function resource(kind, rid, method, data) {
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
          ? method === "DELETE" || (method === "PATCH" && data?.uid)
            ? "chores/" + rid
            : "chores/" + rid + "/completion"
          : "chores";
      case "notes":
        return rid ? "notes/" + rid : "notes";
      default:
        return kind + (rid ? "/" + rid : "");
    }
  }
  const save = (kind, data, rid, done, explicitMethod) => {
    const method = explicitMethod || (rid ? (data ? "PATCH" : "DELETE") : "POST");
    run({
      path: path + "/" + resource(kind, rid, method, data),
      data,
      method,
      done,
    });
  };
  const hidden = Boolean(theme?.prefs?.hideAmounts);
  const amount = (value) => (hidden ? "••••" : rupees(value));
  const props = { flat, path, user, name, save, busy, admin, hidden, amount };
  const balance = flat.balances?.[user.id] ?? 0;
  const tasks = (flat.chores || []).filter((c) => c.uid === user.id);
  const active = tasks.filter((c) => !c.done);
  const latestMonth = Object.keys(flat.report?.months || {}).sort().at(-1);
  const monthSpend = latestMonth ? flat.report.months[latestMonth] || 0 : 0;
  const todayIso = today();
  const overdueChores = useMemo(
    () => (flat.chores || []).filter((c) => !c.done && c.due < todayIso).length,
    [flat.chores, todayIso],
  );
  const harmonyScore = useMemo(() => computeHarmony(flat).score, [flat]);
  const tabs = {
    Home: "home",
    Bills: "receipt_long",
    Settle: "handshake",
    Chores: "task_alt",
    Flat: "group",
    Settings: "tune",
  };
  function items() {
    return Object.entries(tabs).map(([title, icon]) => (
      <m3e-nav-item
        key={title}
        aria-label={title}
        selected={title === tab}
        onClick={() => go({ tab: title })}
      >
        <Icon slot="icon" name={icon} />
        <Icon slot="selected-icon" name={icon} filled />
        {title}
      </m3e-nav-item>
    ));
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
  const pinnedNote = (flat.notes || []).find((n) => n.pinned);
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
                    Profile: "Profile",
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
          <div className="bento-dashboard">
            {pinnedNote && (
              <m3e-callout
                variant="primary"
                shape="rounded"
                className="callout-box"
              >
                <Icon slot="icon" name="push_pin" />
                <span slot="label">Pinned by {pinnedNote.author}</span>
                <span>{pinnedNote.text}</span>
              </m3e-callout>
            )}
            <div className="bento-top">
              <Card className="hero">
                <div className="hero-layout">
                  <div className="money">
                    <div className="hero-label-row">
                      <span className="hero-kicker">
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
                      className="num hero-amount"
                      key={String(hidden) + balance}
                      initial={{ y: 6 }}
                      animate={{ y: 0 }}
                    >
                      {amount(Math.abs(balance))}
                    </motion.strong>
                    <small className="hero-sub">
                      {balance === 0
                        ? "Everyone in " + flat.name + " is squared up."
                        : flat.transfers.length +
                          " simplified transfer" +
                          (flat.transfers.length === 1 ? "" : "s") +
                          " across " +
                          members.length +
                          " flatmates."}
                    </small>
                    <div className="hero-cta">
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
                  <div className="hero-art-slot" aria-hidden="true">
                    <HouseArt />
                  </div>
                </div>
              </Card>
              <div className="kpi-grid">
                <m3e-card
                  actionable
                  variant="filled"
                  className="kpi-tile kpi-surface"
                  onClick={() => go({ tab: "Bills" })}
                >
                  <div className="kpi-pad">
                    <div className="kpi-head">
                      <span className="kpi-icon"><Icon name="monitoring" /></span>
                      <small>This month</small>
                    </div>
                    <strong className="num kpi-val">{amount(monthSpend)}</strong>
                    <small className="kpi-meta">{flat.expenses.length} logged bills</small>
                  </div>
                </m3e-card>
                <m3e-card
                  actionable
                  variant="filled"
                  className="kpi-tile kpi-tertiary"
                  onClick={() => go({ tab: "Flat" })}
                >
                  <div className="kpi-pad">
                    <div className="kpi-head">
                      <span className="kpi-icon"><Icon name="diversity_3" /></span>
                      <small>Harmony</small>
                    </div>
                    <strong className="num kpi-val">{harmonyScore}%</strong>
                    <small className="kpi-meta">
                      {overdueChores ? overdueChores + " overdue chore" + (overdueChores > 1 ? "s" : "") : "All on track"}
                    </small>
                  </div>
                </m3e-card>
                <m3e-card
                  actionable
                  variant="filled"
                  className="kpi-tile kpi-secondary"
                  onClick={() => go({ tab: "Settle" })}
                >
                  <div className="kpi-pad">
                    <div className="kpi-head">
                      <span className="kpi-icon"><Icon name="payments" /></span>
                      <small>Pending</small>
                    </div>
                    <strong className="num kpi-val">{flat.report?.pending ?? 0}</strong>
                    <small className="kpi-meta">
                      {flat.report?.pending ? "Awaiting review" : "No pending"}
                    </small>
                  </div>
                </m3e-card>
                <m3e-card
                  actionable
                  variant="filled"
                  className="kpi-tile kpi-surface"
                  onClick={() => go({ tab: "Chores" })}
                >
                  <div className="kpi-pad">
                    <div className="kpi-head">
                      <span className="kpi-icon"><Icon name="task_alt" /></span>
                      <small>My chores</small>
                    </div>
                    <strong className="num kpi-val">{active.length}</strong>
                    <small className="kpi-meta">
                      {active.length ? "Due soon" : "All caught up"}
                    </small>
                  </div>
                </m3e-card>
              </div>
            </div>
            <div className="bento-main">
              <Card>
                <div className="line card-head">
                  <div>
                    <h2>Recent expenses</h2>
                    <small>Latest shared bills in {flat.name}</small>
                  </div>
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
                {flat.expenses.length > 0 && (
                  <m3e-list variant="segmented" className="seg-list">
                    {flat.expenses.slice(0, 4).map((e) => {
                      const delta = shareDelta(e);
                      return (
                        <m3e-list-item key={e._id}>
                          <span className="tile" slot="leading">
                            <Icon name={categoryIcon(e.category)} />
                          </span>
                          <b className="item-title">{e.title}</b>
                          <span slot="supporting-text" className="item-sub">
                            {name(e.payer)} · {friendlyDate(e.date)}
                          </span>
                          <div slot="trailing" className="row-amount">
                            <b className="num">{amount(e.total)}</b>
                            <small className={"delta-" + delta.tone}>
                              {delta.label}
                            </small>
                          </div>
                        </m3e-list-item>
                      );
                    })}
                  </m3e-list>
                )}
              </Card>
              {showChores && (
                <Card>
                  <div className="line card-head">
                    <div>
                      <h2>My chores</h2>
                      <small>
                        {active.length
                          ? active.length + " remaining on this page"
                          : "Nothing due right now"}
                      </small>
                    </div>
                    <Action
                      label="Open chores"
                      icon="arrow_forward"
                      onClick={() => go({ tab: "Chores" })}
                    />
                  </div>
                  {!active.length ? (
                    <Empty>Nothing due on this page</Empty>
                  ) : (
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
                  )}
                  {active.length > 0 && (
                    <m3e-list variant="segmented" className="seg-list">
                      {active.slice(0, 3).map((c) => (
                        <m3e-list-item key={c._id}>
                          <span className="tile" slot="leading">
                            <Icon name="task_alt" />
                          </span>
                          <b className="item-title">{c.title}</b>
                          <span slot="supporting-text" className="item-sub">
                            {friendlyDate(c.due)}
                          </span>
                          <Action
                            slot="trailing"
                            label={"Complete " + c.title}
                            disabled={busy}
                            icon="check"
                            onClick={() => save("chores", {}, c._id)}
                          />
                        </m3e-list-item>
                      ))}
                    </m3e-list>
                  )}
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
              <div className="bento-main">
                {showSpending && (
                  <Suspense fallback={<Card><ListSkeleton rows={3} /></Card>}>
                    <Trends report={flat.report} flat={flat} hidden={hidden} />
                  </Suspense>
                )}
                <div className="side-stack">
                  <Harmony flat={flat} calm={calm} />
                  {showActivity && (
                    <Card>
                      <div className="line card-head">
                        <h2>Recent activity</h2>
                        <Icon name="history" />
                      </div>
                      {!flat.activity.length && (
                        <Empty icon="history">No activity yet.</Empty>
                      )}
                      {flat.activity.length > 0 && (
                        <m3e-list variant="segmented" className="seg-list activity-list">
                          {flat.activity.slice(0, 6).map((a, i) => (
                            <m3e-list-item key={i}>
                              <Icon slot="leading" name="history" />
                              <span className="event-copy">{a}</span>
                            </m3e-list-item>
                          ))}
                        </m3e-list>
                      )}
                    </Card>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
        {tab === "Chores" && (
          <Suspense fallback={<ChoresSkeleton />}>
            <Chores {...props} />
          </Suspense>
        )}
        {tab === "Bills" && (
          <Suspense fallback={<BillsSkeleton />}>
            <Expenses
              {...props}
              add={params.has("add")}
              close={() => go({ tab: "Bills" }, { replace: true })}
            />
          </Suspense>
        )}
        {tab === "Settle" && (
          <Suspense fallback={<SettleSkeleton />}>
            <Payments {...props} />
          </Suspense>
        )}
        {tab === "Settings" && (
          <Suspense fallback={<SettingsSkeleton />}>
            <SettingsPanel theme={theme} fullPage />
          </Suspense>
        )}
        {tab === "Profile" && (
          <Suspense fallback={<ProfileSkeleton />}>
            <Profile user={user} calm={calm} />
          </Suspense>
        )}
        {tab === "Flat" && (
          <>
            <Card>
              <div className="line">
                <h2>Members ({members.length})</h2>
                {hasInvite && (
                  <StatusBadge tone="pos" icon="link">
                    Invite active
                  </StatusBadge>
                )}
              </div>
              <m3e-list variant="segmented" className="seg-list">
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
                    <m3e-list-item key={m.uid}>
                      <Avatar slot="leading" name={m.name} />
                      <span className="actions">
                        <b>{m.name}</b>
                        <StatusBadge
                          tone={m.role === "admin" ? "pos" : "neutral"}
                        >
                          {m.role === "admin" ? "Admin" : "Member"}
                        </StatusBadge>
                      </span>
                      <span slot="supporting-text" className="num">
                        {balanceLabel(mBal, amount)}
                        {m.upiId ? " · " + m.upiId : ""}
                      </span>
                      {admin && m.uid !== user.id && (
                        <Button
                          slot="trailing"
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
                    </m3e-list-item>
                  );
                })}
              </m3e-list>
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
            <Card>
              <div className="line">
                <div>
                  <h2>My UPI ID</h2>
                  <small>
                    Shown when flatmates tap Pay via UPI so they get your QR code
                    & app links.
                  </small>
                </div>
                <span className="tile">
                  <Icon name="qr_code_2" />
                </span>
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
              <div className="line card-head">
                <div>
                  <h2>House pinboard</h2>
                  <small>Wi-Fi hints, landlord info, guest dates & flat reminders</small>
                </div>
                <span className="tile">
                  <Icon name="push_pin" />
                </span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = noteDraft.trim();
                  if (!clean) return;
                  save("notes", { text: clean, pinned: !(flat.notes || []).some((n) => n.pinned) }, null, () =>
                    setNoteDraft(""),
                  );
                }}
              >
                <div className="inline-form">
                  <Field>
                    Post a note for flatmates
                    <input
                      maxLength="240"
                      placeholder="e.g. Gas cylinder delivery tomorrow 10 AM"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                    />
                  </Field>
                  <Button icon="add" disabled={busy || !noteDraft.trim()}>
                    Post
                  </Button>
                </div>
              </form>
              {!(flat.notes || []).length ? (
                <Empty icon="sticky_note_2">No notices pinned yet.</Empty>
              ) : (
                <m3e-list variant="segmented" className="seg-list">
                  {flat.notes.map((n) => (
                    <m3e-list-item key={n._id}>
                      <Icon slot="leading" name={n.pinned ? "push_pin" : "sticky_note_2"} filled={Boolean(n.pinned)} />
                      <span>{n.text}</span>
                      <span slot="supporting-text">
                        {n.author}{n.pinned ? " · Pinned to Home" : ""}
                      </span>
                      <div slot="trailing" className="actions">
                        <Action
                          icon="push_pin"
                          label={n.pinned ? "Unpin note" : "Pin note"}
                          disabled={busy}
                          onClick={() => save("notes", { pinned: !n.pinned }, n._id, undefined, "PATCH")}
                        />
                        {(admin || n.uid === user.id) && (
                          <Action
                            icon="delete"
                            label="Delete note"
                            disabled={busy}
                            onClick={() => save("notes", undefined, n._id, undefined, "DELETE")}
                          />
                        )}
                      </div>
                    </m3e-list-item>
                  ))}
                </m3e-list>
              )}
            </Card>
            <Suspense fallback={<Card><ListSkeleton rows={2} /></Card>}>
              <Statement
                flat={flat}
                name={name}
                path={path}
                hidden={hidden}
                amount={amount}
              />
            </Suspense>
          </>
        )}
        {!["Flat", "Settings", "Profile"].includes(tab) && (page > 0 || flat.more) && (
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
        <div className="fab-wrap mobile-only">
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
          <m3e-list variant="segmented" className="shortcut-list">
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
              <m3e-list-item key={key}>
                <span>{label}</span>
                <kbd slot="trailing" className="shortcut-kbd">{key}</kbd>
              </m3e-list-item>
            ))}
          </m3e-list>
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
