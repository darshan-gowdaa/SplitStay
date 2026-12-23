import { States } from "./States.jsx";
import { useEffect, useState, useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";
import { unlock, feedback, notice } from "../lib/feedback.js";
import { preferences } from "../design-system/tokens/theme.js";
import { useFeedback } from "../design-system/components/Feedback.jsx";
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
import { Welcome } from "../features/auth/Welcome.jsx";
import { DemoStates } from "../features/auth/DemoStates.jsx";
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
  const notify = useFeedback();
  const [invites, setInvites] = useState({});
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const showDemo = document.documentElement.dataset.demo === "true";
  const isSpecial = pathname === "/demo" || pathname === "/design";
  const userQuery = useQuery({
    queryKey: ["me"],
    queryFn: ({ signal }) => api("auth/session", undefined, "GET", signal),
    enabled: !isSpecial,
    staleTime: 10000,
    refetchOnWindowFocus: true,
    refetchIntervalInBackground: false,
    refetchInterval: (query) => (query.state.data ? 30000 : false),
  });
  const user = userQuery.data;
  useEffect(() => {
    if (user && isAuthPage) replace("/households");
  }, [user, isAuthPage, replace]);
  const demo = useQuery({
    queryKey: ["demo"],
    queryFn: ({ signal }) => api("demo/flatmates", undefined, "GET", signal),
    enabled: pathname === "/demo",
    refetchInterval: false,
  });
  const path = "households/" + id;
  const page = search.get("page") || 0;
  const url = path + "?page=" + encodeURIComponent(page);
  const householdKey = ["household", user?.id, path];
  const summaryKey = [...householdKey, "summary", url];
  const flatQuery = useQuery({
    queryKey: summaryKey,
    queryFn: ({ signal }) => api(url, undefined, "GET", signal),
    enabled: Boolean(user && id && !isSpecial),
    retry: false,
    staleTime: 10000,
    refetchOnWindowFocus: true,
    refetchIntervalInBackground: false,
    refetchInterval: 30000,
  });
  const accessLost = [401, 403, 404].includes(flatQuery.error?.status);
  const flat = user && !accessLost ? flatQuery.data : null;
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
    onMutate: async ({ path: resource, data, method }) => {
      const [, flatId, collection, recordId, extra] = resource.split("/");
      const canPreview =
        resource.startsWith("households/") &&
        flatId === id &&
        recordId &&
        !extra &&
        ((collection === "notes" && ["PATCH", "DELETE"].includes(method)) ||
          (collection === "shopping-items" && method === "DELETE"));
      if (!canPreview) return;
      await client.cancelQueries({ queryKey: summaryKey, exact: true });
      const previous = client.getQueryData(summaryKey);
      if (!previous) return;
      const field = collection === "notes" ? "notes" : "shopping";
      const rows = previous[field] || [];
      const next =
        method === "DELETE"
          ? rows.filter((row) => row._id !== recordId)
          : rows
              .map((row) =>
                row._id === recordId ? { ...row, pinned: data.pinned } : row,
              )
              .sort(
                (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
              );
      client.setQueryData(summaryKey, { ...previous, [field]: next });
      return { key: summaryKey, previous };
    },
    onError: (error, _variables, optimistic) => {
      if (optimistic) client.setQueryData(optimistic.key, optimistic.previous);
      notify(error.message, "error");
    },
    onSuccess: async (result, variables) => {
      const { path: reqPath, method, done } = variables;
      if (reqPath.startsWith("auth/") || reqPath === "demo/flatmates") {
        // A late response from the previous session must not restore its data.
        await client.cancelQueries();
        setInvites({});
        client.removeQueries({ predicate: (q) => q.queryKey.length > 1 });
        if (reqPath === "demo/flatmates") {
          client.removeQueries({ queryKey: ["me"] });
          notify("Demo ready");
          navigate("/households/" + result.id);
          return;
        }
        client.setQueryData(["me"], null);
        if (reqPath === "auth/logout") {
          notify("Logged out");
          navigate("/login");
          return;
        }
        await client.invalidateQueries({ queryKey: ["me"] });
        notify(reqPath === "auth/register" ? "Account created" : "Logged in");
        navigate("/households");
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
        notify(
          text,
          icon === "schedule" || icon === "cancel" ? "warning" : "success",
        );
      }
      if (reqPath.startsWith("households/" + id + "/")) {
        const [, , collection, , action] = reqPath.split("/");
        const refreshBills = collection === "expenses" || action === "purchase";
        await client.invalidateQueries({
          queryKey: refreshBills ? householdKey : [...householdKey, "summary"],
        });
      } else {
        await client.invalidateQueries();
      }
      if (result?.id) {
        notify(
          reqPath.endsWith("/join")
            ? "You joined the household"
            : "Household created",
        );
        navigate("/households/" + result.id);
      }
      done?.();
    },
  });
  useEffect(() => {
    if (!online) notify("You’re offline. Reconnect before saving.", "warning");
  }, [online, notify]);
  const calm = theme.calm;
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
  const showFlatError = user && id && !isSpecial && flatQuery.error;
  const accountPath = pathname === "/register" ? "auth/register" : "auth/login";
  const authError =
    !user && !isSpecial && mutation.variables?.path === accountPath
      ? mutation.error
      : null;
  const error =
    (authError ? null : mutation.error) || showUserError || showFlatError;
  const hasHouseholdNav = Boolean(
    id && !isSpecial && (user || userQuery.isPending),
  );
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
          {user && flat && (
            <m3e-icon-button
              href={`/households/${id}/settings`}
              aria-label="Household settings"
              aria-current={pathname.endsWith("/settings") ? "page" : undefined}
              onClick={(event) => {
                if (
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                )
                  return;
                event.preventDefault();
                navigate(`/households/${id}/settings`);
              }}
            >
              <Icon name="tune" />
            </m3e-icon-button>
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
                  <Avatar name={user.name} size={36} />
                </Link>
              ) : (
                <Avatar name={user.name} size={36} />
              )}
              <Action
                label="Log out"
                icon="logout"
                disabled={props.busy}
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
          <CalloutBanner
            variant="tertiary"
            icon="wifi_off"
            label="Offline"
            action={
              <Button
                variant="outlined"
                onClick={() => {
                  if (navigator.onLine) {
                    onlineManager.setOnline(true);
                    client.invalidateQueries();
                  }
                }}
              >
                Retry
              </Button>
            }
          >
            Reconnect before saving changes
          </CalloutBanner>
        </div>
      )}
      {error && (
        <div role="alert" className="banner-wrap">
          <CalloutBanner
            variant="error"
            icon="error"
            label="Action needed"
            action={
              <div className="action-row">
                {mutation.error && (
                  <Button variant="text" onClick={() => mutation.reset()}>
                    Dismiss
                  </Button>
                )}
                <Button
                  variant="tonal"
                  onClick={() => {
                    mutation.reset();
                    client.invalidateQueries();
                  }}
                >
                  Refresh
                </Button>
              </div>
            }
          >
            {error.message}
          </CalloutBanner>
        </div>
      )}
      {mutation.isPending && (
        <m3e-linear-progress-indicator
          className="workspace-save-progress"
          indeterminate
          aria-label="Saving"
        />
      )}
      {pathname === "/demo" ? (
        <Card>
          {!demo.error && (
            <div className="line intro-tight">
              <div className="card-head-stack">
                <small>Interactive sandbox · fictional data</small>
                <h1>Explore Gulmohar House</h1>
              </div>
              <span className="ledger-row-icon">
                <Icon name="apartment" />
              </span>
            </div>
          )}
          {!demo.error && (
            <p className="muted-copy">
              Choose a fictional flatmate to explore shared bills and chores.
              Everyone can see changes here. Keep personal and banking details
              private.
            </p>
          )}
          {demo.isPending && <DemoGridSkeleton count={5} />}
          {!demo.isPending && demo.data?.people?.length > 0 && (
            <div className="demo-grid">
              {demo.data.people.map((name, idx) => (
                <m3e-card
                  actionable
                  variant="outlined"
                  className="demo-person"
                  key={name}
                  disabled={props.busy}
                  onClick={() =>
                    props.run({ path: "demo/flatmates", data: { name } })
                  }
                >
                  <span className="demo-identity">
                    <Avatar name={name} size={52} />
                    <b>{name}</b>
                    <small>{idx === 0 ? "Admin" : "Flatmate"}</small>
                  </span>
                </m3e-card>
              ))}
            </div>
          )}
          {demo.error && !showDemo ? (
            <>
              {" "}
              <h1>Demo unavailable</h1>
              <p>
                This server has the demo turned off. Log in or create an account
                to start a household.
              </p>
            </>
          ) : (
            demo.error && (
              <Empty
                icon="info"
                action={
                  <Button variant="tonal" onClick={() => demo.refetch()}>
                    Try again
                  </Button>
                }
              >
                {demo.error.message}
              </Empty>
            )
          )}
          <div className="action-row">
            <Link className="nav-quiet" href="/login">
              Log in with an account
            </Link>
            <Link className="nav-quiet" href="/register">
              Create account
            </Link>
          </div>
          <DemoStates />
        </Card>
      ) : pathname === "/design" ? (
        <States calm={calm} showDemo={showDemo} />
      ) : !user && showUserError ? (
        <Card>
          <Empty icon="cloud_off">Couldn’t open your workspace</Empty>
        </Card>
      ) : !user && (isAuthPage || !userQuery.isPending) ? (
        <div className="auth auth-entry">
          <Card className="auth-card">
            <Account
              key={pathname}
              register={pathname === "/register"}
              {...props}
              pending={mutation.isPending}
              error={authError?.message}
              clearError={mutation.reset}
            />
            <div className="line auth-links">
              <Link
                className="nav-quiet"
                href={pathname !== "/register" ? "/register" : "/login"}
              >
                {pathname !== "/register"
                  ? "Create account"
                  : "Already registered? Log in"}
              </Link>
              {showDemo && (
                <Link className="nav-quiet" href="/demo">
                  Try live demo
                </Link>
              )}
            </div>
          </Card>
          <Welcome compact />
        </div>
      ) : userQuery.isPending ? (
        id && !isSpecial ? (
          routeSkeleton()
        ) : pathname === "/households" ? (
          <HouseListSkeleton />
        ) : (
          <div className="center-loader">
            <MorphLoader label="Opening SplitStay…" contained />
          </div>
        )
      ) : !id ? (
        <House {...props} />
      ) : flatQuery.isPending && !flat ? (
        routeSkeleton()
      ) : (
        flat && (
          <Flat
            key={user.id + ":" + id}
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
