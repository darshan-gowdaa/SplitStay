import "../design-system/components/workspace-m3e.js";
import { Suspense, lazy, useCallback, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BillsSkeleton, Button, ChoresSkeleton, Icon, ProfileSkeleton, SettingsSkeleton, SettleSkeleton } from "../design-system/components/Button.jsx";
import { ConfirmDialog } from "../design-system/components/Controls.jsx";
import { rupees } from "../lib/format.js";
import { springFor } from "../design-system/tokens/theme.js";
import { useSlideDirection } from "../design-system/components/Motion.jsx";
import { HouseholdNav } from "./HouseholdNav.jsx";
import { FlatmateAvatars } from "./FlatmateAvatars.jsx";
import { HomeView } from "./HomeView.jsx";
import { MembersView } from "./MembersView.jsx";
import { ShortcutsDialog } from "./ShortcutsDialog.jsx";
import { resourcePath, useFlatShortcuts } from "./useFlatShortcuts.js";

const SettingsPanel = lazy(() => import("./SettingsPanel.jsx").then((m) => ({ default: m.SettingsPanel })));
const Chores = lazy(() => import("../features/chores/Chores.jsx").then((m) => ({ default: m.Chores })));
const Expenses = lazy(() => import("../features/expenses/Expenses.jsx").then((m) => ({ default: m.Expenses })));
const Payments = lazy(() => import("../features/settlements/Payments.jsx").then((m) => ({ default: m.Payments })));
const Profile = lazy(() => import("../features/profile/Profile.jsx").then((m) => ({ default: m.Profile })));

const SECTIONS = { Home: "", Bills: "/expenses", Settle: "/settlements", Chores: "/chores", Flat: "/members", Settings: "/settings", Profile: "/profile" };
const TAB_TITLES = { Bills: "Expenses", Chores: "Chores", Settle: "Settle up", Flat: "Your flat", Settings: "Settings", Profile: "Profile" };

export function Flat({ flat, user, path, run, busy, invite, theme, calm, savingExpense, onLogout }) {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();
  const [removeTarget, setRemoveTarget] = useState(null);
  const [showKeys, setShowKeys] = useState(false);
  const [, startTransition] = useTransition();

  const urlTab = Object.keys(SECTIONS).find((k) => pathname === "/" + path + SECTIONS[k]) || "Home";
  const [navState, setNavState] = useState({ tab: null, from: pathname });
  if (navState.from !== pathname) setNavState({ tab: null, from: pathname });
  const tab = navState.tab && navState.from === pathname ? navState.tab : urlTab;

  const go = useCallback(
    ({ tab: nextTab, ...filters }, options) => {
      setNavState({ tab: nextTab, from: pathname });
      const query = new URLSearchParams(filters).toString();
      const target = "/" + path + SECTIONS[nextTab] + (query ? "?" + query : "");
      startTransition(() => { router[options?.replace ? "replace" : "push"](target); });
    },
    [path, pathname, router],
  );
  const selectTab = useCallback((nextTab) => go({ tab: nextTab }), [go]);
  const closeBills = useCallback(() => go({ tab: "Bills" }, { replace: true }), [go]);
  useFlatShortcuts(go, setShowKeys);

  const page = Number(params.get("page") || 0);
  const direction = useSlideDirection(Object.keys(SECTIONS).indexOf(tab));
  const members = useMemo(() => flat.members || [], [flat.members]);
  const memberMap = useMemo(() => new Map(members.map((m) => [m.uid, m])), [members]);
  const currentMember = memberMap.get(user.id);
  const admin = currentMember?.role === "admin";
  const name = useCallback((uid) => memberMap.get(uid)?.name || "Former member", [memberMap]);
  const save = useCallback(
    (kind, data, rid, done, explicitMethod) => {
      const method = explicitMethod || (rid ? (data ? "PATCH" : "DELETE") : "POST");
      run({ path: path + "/" + resourcePath(kind, rid, method, data), data, method, done });
    },
    [path, run],
  );
  const hidden = Boolean(theme?.prefs?.hideAmounts);
  const amount = useCallback((value) => (hidden ? "••••" : rupees(value)), [hidden]);
  const toggleAmounts = useCallback(() => theme.update({ hideAmounts: !hidden }), [hidden, theme]);
  const shared = useMemo(
    () => ({ flat, path, user, name, save, busy, admin, calm, hidden, amount }),
    [flat, path, user, name, save, busy, admin, calm, hidden, amount],
  );

  return (
    <>
      <HouseholdNav tab={tab} onSelect={selectTab} onLogout={onLogout} busy={busy} calm={calm} />
      <div className="line intro workspace-intro">
        <div className="intro-heading">
          <Link className="mobile-switcher" href="/households">
            <Icon name="apartment" /><span>{flat.name}</span><Icon name="expand_more" />
          </Link>
          <h1>{tab === "Home" ? "Overview" : TAB_TITLES[tab] || flat.name}</h1>
          {tab === "Home" && <small className="intro-sub desktop-only">{flat.name} · {members.length} flatmate{members.length === 1 ? "" : "s"}</small>}
        </div>
        {tab === "Home" && (
          <div className="actions">
            <FlatmateAvatars members={members} />
            <div className="shortcut-slot desktop-only">
              <button type="button" className="shortcut-trigger" aria-label="Keyboard shortcuts" onClick={() => setShowKeys(true)}>
                <kbd className="keycap">?</kbd><span className="shortcut-reveal"><span>Shortcuts</span></span>
              </button>
            </div>
          </div>
        )}
      </div>
      <motion.div key={tab} initial={calm || !direction ? false : { x: direction * 8 }} animate={{ x: 0 }} transition={springFor(theme?.prefs)}>
        {tab === "Home" && (
          <HomeView props={shared} page={page} go={go} toggleAmounts={toggleAmounts} showSpending={theme?.prefs?.showSpending !== false} showChores={theme?.prefs?.showChores !== false} showActivity={theme?.prefs?.showActivity !== false} />
        )}
        {tab === "Chores" && <Suspense fallback={<ChoresSkeleton />}><Chores {...shared} /></Suspense>}
        {tab === "Bills" && (
          <Suspense fallback={<BillsSkeleton />}>
            <Expenses {...shared} key={params.get("bill") || params.get("month") || "all"} bill={params.get("bill")} month={params.get("month")} add={params.has("add")} close={closeBills} savingExpense={savingExpense} />
          </Suspense>
        )}
        {tab === "Settle" && <Suspense fallback={<SettleSkeleton />}><Payments {...shared} reviewId={params.get("review")} /></Suspense>}
        {tab === "Settings" && <Suspense fallback={<SettingsSkeleton />}><SettingsPanel theme={theme} fullPage /></Suspense>}
        {tab === "Profile" && <Suspense fallback={<ProfileSkeleton />}><Profile user={user} calm={calm} hidden={hidden} /></Suspense>}
        {tab === "Flat" && (
          <MembersView flat={flat} members={members} currentMember={currentMember} user={user} admin={admin} busy={busy} invite={invite} path={path} name={name} hidden={hidden} amount={amount} save={save} onRemove={setRemoveTarget} />
        )}
        {!["Flat", "Settings", "Profile", "Bills"].includes(tab) && (page > 0 || flat.more) && (
          <div className="pager">
            {page > 0 && <Button variant="outlined" onClick={() => go({ tab, page: page - 1 })}>Previous</Button>}
            {flat.more && <Button variant="tonal" onClick={() => go({ tab, page: page + 1 })}>Next page</Button>}
          </div>
        )}
      </motion.div>
      {tab === "Bills" && !params.has("add") && (
        <div className="fab-wrap mobile-only">
          <m3e-fab variant="primary-container" aria-label="Add expense" onClick={() => go({ tab: "Bills", add: "1" })}>
            <Icon name="add" />
          </m3e-fab>
        </div>
      )}
      <ShortcutsDialog open={showKeys} onClose={() => setShowKeys(false)} />
      <ConfirmDialog
        open={Boolean(removeTarget)}
        title={"Remove " + (removeTarget?.name || "member") + "?"}
        body="Historical expenses stay intact, and the current invite code will be revoked."
        confirmLabel="Remove member"
        destructive
        busy={busy}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => { if (removeTarget) save("members", undefined, removeTarget.uid); }}
      />
    </>
  );
}
