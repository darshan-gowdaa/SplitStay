import { States } from "./States.jsx";
import { useEffect, useState, useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";
import { unlock, feedback, notice } from "../lib/feedback.js";
import { preferences } from "../design-system/tokens/theme.js";
import { motion } from "motion/react";
const subscribe = (fn) => onlineManager.subscribe(fn);
import {
  Button,
  Action,
  Icon,
  Avatar,
  Card,
  Empty,
  MorphLoader,
  CalloutBanner,
  BillsSkeleton,
  ChoresSkeleton,
  DashboardSkeleton,
  DemoGridSkeleton,
  FlatSkeleton,
  HouseListSkeleton,
  ProfileSkeleton,
  SettingsSkeleton,
  SettleSkeleton,
} from "../design-system/components/Button.jsx";
import { Appearance } from "./Appearance.jsx";
import { HouseArt } from "./HouseArt.jsx";
import Link from "next/link";
import {
  useRouter,
  usePathname,
  useParams,
  useSearchParams,
} from "next/navigation";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
} from "@tanstack/react-query";
import { Account } from "../features/auth/Account.jsx";
import { House } from "../features/household/House.jsx";
import { api } from "../lib/http.js";
import { Flat } from "./Flat.jsx";
const client = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});
export function App() {
  return (
    <QueryClientProvider client={client}>
      <Appearance>{(theme) => <Screen theme={theme} />}</Appearance>
    </QueryClientProvider>
  );
}
function Screen({ theme }) {
  const online = useSyncExternalStore(subscribe, () =>
    onlineManager.isOnline(),
  );
  const { push: navigate, replace } = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const { householdId: id } = useParams();
  const [toast, setToast] = useState(null);
  const [invites, setInvites] = useState({});
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isSpecial = pathname === "/demo" || pathname === "/design";
  const userQuery = useQuery({
    queryKey: ["me"],
    queryFn: () => api("auth/session"),
    enabled: !isSpecial,
    staleTime: 10000,
    refetchOnWindowFocus: true,
    refetchIntervalInBackground: false,
    refetchInterval: (query) => (query.state.data ? 30000 : false),
  });
  const user = userQuery.error ? null : userQuery.data;
  useEffect(() => {
    if (user && isAuthPage) replace("/households");
  }, [user, isAuthPage, replace]);
  const demo = useQuery({
    queryKey: ["demo"],
    queryFn: () => api("demo/flatmates"),
    enabled: pathname === "/demo",
    refetchInterval: false,
  });
  const path = "households/" + id;
  const page = search.get("page") || 0;
  const url = path + "?page=" + page;
  const flatQuery = useQuery({
    queryKey: ["household", url],
    queryFn: () => api(url),
    enabled: Boolean(id && !isSpecial),
    retry: false,
    placeholderData: (prev) => (user ? prev : undefined),
    staleTime: 10000,
    refetchOnWindowFocus: true,
    refetchIntervalInBackground: false,
    refetchInterval: 30000,
  });
  const flat = user && !flatQuery.error ? flatQuery.data : null;
  function routeSkeleton() {
    if (pathname.endsWith("/expenses")) return <BillsSkeleton />;
    if (pathname.endsWith("/settlements")) return <SettleSkeleton />;
    if (pathname.endsWith("/chores")) return <ChoresSkeleton />;
    if (pathname.endsWith("/members")) return <FlatSkeleton />;
    if (pathname.endsWith("/settings")) return <SettingsSkeleton />;
    if (pathname.endsWith("/profile")) return <ProfileSkeleton />;
    return <DashboardSkeleton />;
  }
  const mutation = useMutation({
    networkMode: "always",
    mutationFn: ({ path, data, method }) => api(path, data, method),
    onSuccess: async (result, variables) => {
      const { path: reqPath, method, done } = variables;
      if (reqPath === "auth/logout") {
        setToast(null);
        setInvites({});
        client.setQueryData(["me"], null);
        client.removeQueries({ predicate: (q) => q.queryKey.length > 1 });
        navigate("/login");
        return;
      }
      if (reqPath.endsWith("/invites") && id) {
        if (method === "DELETE") {
          setInvites((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        } else if (result?.code) {
          setInvites((prev) => ({
            ...prev,
            [id]: { code: result.code, expires: result.expires },
          }));
        }
      }
      if (reqPath.startsWith("households/") && (result?.ok || result?.code)) {
        const [icon, text, soundKind] = notice(variables);
        if (soundKind) feedback(soundKind);
        setToast({ key: Date.now(), icon, text });
      }
      if (reqPath.startsWith("households/" + id + "/")) {
        await client.invalidateQueries({ queryKey: ["household"] });
      } else {
        if (reqPath.startsWith("auth/")) {
          client.removeQueries({ queryKey: ["household"] });
        }
        await client.invalidateQueries();
      }
      if (result?.id) navigate("/households/" + result.id);
      else if (reqPath.startsWith("auth/")) navigate("/households");
      done?.();
    },
  });
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);
  const calm = theme?.prefs?.motion === "off";
  const props = {
    user,
    run: (vars) => {
      if (!online || mutation.isPending) return;
      if (preferences().sound) unlock();
      mutation.mutate(vars);
    },
    busy: mutation.isPending || !online,
    theme,
    calm,
  };
  const showUserError = !isAuthPage && !isSpecial && userQuery.error;
  const showFlatError = Boolean(user && id && !isSpecial && flatQuery.error);
  const error = mutation.error || showUserError || showFlatError;
  const hasHouseholdNav = Boolean(id && !isSpecial && (user || userQuery.isPending));
  return (
    <main className={hasHouseholdNav ? "shell has-nav" : "shell"}>
      <header>
        <Link href={user ? "/households" : "/"}>
          <Icon name="cottage" />
          SplitStay
        </Link>
        <div className="actions">
          {user && (
            <Link className="switcher" href="/households">
              <Icon name="apartment" />
              {flat?.name || user.name}
              <Icon name="expand_more" />
            </Link>
          )}
          {!(user && id) && (
            <Action
              label="Appearance settings"
              icon="settings"
              onClick={theme.open}
            />
          )}
          {user && (
            <>
              {id && !isSpecial ? (
                <Link
                  className="avatar-link"
                  href={"/households/" + id + "/profile"}
                  aria-label="Open profile"
                  title="Profile & received proofs"
                >
                  <Avatar name={user.name} size={36} animate={calm ? false : "hover"} />
                </Link>
              ) : (
                <Avatar name={user.name} size={36} animate={calm ? false : "hover"} />
              )}
              <Action
                label="Log out"
                icon="logout"
                disabled={!online}
                onClick={() =>
                  mutation.mutate({ path: "auth/logout", data: {} })
                }
              />
            </>
          )}
        </div>
      </header>
      {!online && (
        <div role="alert" className="banner-wrap">
          <CalloutBanner variant="tertiary" icon="wifi_off" label="Offline">
            Reconnect before saving changes.
          </CalloutBanner>
        </div>
      )}
      {error && (
        <div role="alert" className="banner-wrap">
          <CalloutBanner
            variant="error"
            icon="error"
            label="Something needs attention"
            action={
              <Button
                variant="tonal"
                onClick={() => {
                  mutation.reset();
                  client.invalidateQueries();
                }}
              >
                Dismiss & refresh
              </Button>
            }
          >
            {error.message}
          </CalloutBanner>
        </div>
      )}
      {mutation.isPending && (
        <m3e-linear-progress-indicator
          variant="wavy"
          indeterminate
          aria-label="Saving"
        />
      )}
      {toast && (
        <m3e-snackbar key={toast.key} open dismissible duration={3500}>
          <div role="status" className="actions">
            <motion.span
              initial={{ scale: 0.6, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
            >
              <Icon name={toast.icon} />
            </motion.span>
            {toast.text}
          </div>
        </m3e-snackbar>
      )}
      {pathname === "/demo" ? (
        <Card>
          <div className="line intro-tight">
            <div>
              <small>Interactive sandbox · fictional data</small>
              <h1>Explore Gulmohar House</h1>
            </div>
            <Icon name="apartment" />
          </div>
          <p>
            Pick a fictional flatmate at Gulmohar House (Bengaluru). Shared
            demo — please avoid entering real personal or banking details.
          </p>
          {demo.isPending && <DemoGridSkeleton count={5} />}
          {!demo.isPending && demo.data?.people?.length > 0 && (
            <div className="demo-grid">
              {demo.data.people.map((name, idx) => (
                <m3e-card
                  actionable
                  variant="outlined"
                  className="demo-person"
                  key={name}
                  disabled={mutation.isPending}
                  onClick={() =>
                    mutation.mutate({ path: "demo/flatmates", data: { name } })
                  }
                >
                  <Avatar
                    name={name}
                    size={56}
                    animate={calm ? false : "always"}
                  />
                  <b>{name}</b>
                  <small>{idx === 0 ? "Admin" : "Flatmate"}</small>
                </m3e-card>
              ))}
            </div>
          )}
          {demo.error && (
            <Empty icon="info">
              Demo mode is disabled on this server (run <code>npm run demo</code>{" "}
              locally or set <code>ENABLE_DEMO=true</code>).
            </Empty>
          )}
          <div className="actions">
            <Link href="/login">Log in with an account</Link>
            <Link href="/register">Create account</Link>
          </div>
        </Card>
      ) : pathname === "/design" ? (
        <States calm={calm} />
      ) : isAuthPage && !user ? (
        <div className="auth">
          <div className="welcome">
            <HouseArt />
            <h1>
              Share a home.
              <br />
              Split the bills.
            </h1>
            <p>
              Know what you owe, what needs doing and what’s happening at home.
            </p>
          </div>
          <Card>
            <Account
              key={pathname}
              register={pathname === "/register"}
              {...props}
            />
            <div className="line auth-links">
              <Link href={pathname === "/login" ? "/register" : "/login"}>
                {pathname === "/login"
                  ? "Create account"
                  : "Already registered? Log in"}
              </Link>
              <Link href="/demo">Try live demo</Link>
            </div>
          </Card>
        </div>
      ) : userQuery.isPending ? (
        id && !isSpecial ? routeSkeleton() : pathname === "/households" ? <HouseListSkeleton /> : (
          <div className="center-loader">
            <MorphLoader label="Opening SplitStay…" contained />
          </div>
        )
      ) : !user ? (
        <div className="auth">
          <div className="welcome">
            <HouseArt />
            <h1>
              Share a home.
              <br />
              Split the bills.
            </h1>
            <p>
              Know what you owe, what needs doing and what’s happening at home.
            </p>
          </div>
          <Card>
            <Account key="fallback-login" register={false} {...props} />
            <div className="line auth-links">
              <Link href="/register">Create account</Link>
              <Link href="/demo">Try live demo</Link>
            </div>
          </Card>
        </div>
      ) : !id ? (
        <House {...props} />
      ) : flatQuery.isPending && !flat ? (
        routeSkeleton()
      ) : (
        flat && (
          <Flat
            key={id}
            {...props}
            path={path}
            flat={flat}
            invite={invites[id] || null}
          />
        )
      )}
    </main>
  );
}
