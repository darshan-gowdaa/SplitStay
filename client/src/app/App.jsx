import { Suspense, lazy, useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { QueryClient, QueryClientProvider, onlineManager, useQuery } from "@tanstack/react-query";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { unlock } from "../lib/feedback.js";
import { preferences } from "../design-system/tokens/theme.js";
import { useFeedback } from "../design-system/components/Feedback.jsx";
import {
  BillsSkeleton, Card, ChoresSkeleton, DashboardSkeleton, Empty,
  FlatSkeleton, HouseListSkeleton, MorphLoader, ProfileSkeleton,
  SettingsSkeleton, SettleSkeleton,
} from "../design-system/components/Button.jsx";
import { Appearance } from "./Appearance.jsx";
import { AppHeader } from "./AppHeader.jsx";
import { AppBanners } from "./AppBanners.jsx";
import { SESSION_CHANGE_KEY, useWorkspaceMutation } from "./useWorkspaceMutation.js";
import { api } from "../lib/http.js";

const OnboardingView = lazy(() => import("./OnboardingView.jsx").then((m) => ({ default: m.OnboardingView })));
const AuthView = lazy(() => import("./AuthView.jsx").then((m) => ({ default: m.AuthView })));
const DemoView = lazy(() => import("./DemoView.jsx").then((m) => ({ default: m.DemoView })));
const States = lazy(() => import("./States.jsx").then((m) => ({ default: m.States })));
const House = lazy(() => import("../features/household/House.jsx").then((m) => ({ default: m.House })));
const Flat = lazy(() => import("./Flat.jsx").then((m) => ({ default: m.Flat })));

const subscribe = (fn) => onlineManager.subscribe(fn);
const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function routeSkeleton(pathname) {
  if (pathname.endsWith("/expenses")) return <BillsSkeleton />;
  if (pathname.endsWith("/settlements")) return <SettleSkeleton />;
  if (pathname.endsWith("/chores")) return <ChoresSkeleton />;
  if (pathname.endsWith("/members")) return <FlatSkeleton />;
  if (pathname.endsWith("/settings")) return <SettingsSkeleton />;
  if (pathname.endsWith("/profile")) return <ProfileSkeleton />;
  return <DashboardSkeleton />;
}

export function App() {
  return (
    <QueryClientProvider client={client}>
      <Appearance>{(theme) => <Screen theme={theme} />}</Appearance>
    </QueryClientProvider>
  );
}

function Screen({ theme }) {
  const online = useSyncExternalStore(subscribe, () => onlineManager.isOnline());
  const { push: navigate, replace } = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const { householdId: id } = useParams();
  const notify = useFeedback();
  const [invites, setInvites] = useState({});
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isOnboarding = pathname === "/onboarding";
  const isWorkspace = isOnboarding || pathname === "/households" || pathname.startsWith("/households/");
  const showDemo = document.documentElement.dataset.demo === "true";
  const isSpecial = pathname === "/demo" || pathname === "/design";
  useEffect(() => {
    const onSessionChange = (event) => {
      if (event.key === SESSION_CHANGE_KEY) window.location.reload();
    };
    window.addEventListener("storage", onSessionChange);
    return () => window.removeEventListener("storage", onSessionChange);
  }, []);

  const userQuery = useQuery({
    queryKey: ["me"],
    queryFn: ({ signal }) => api("auth/session", undefined, "GET", signal),
    enabled: !isSpecial,
    staleTime: 10000,
    refetchOnWindowFocus: "always",
    refetchIntervalInBackground: false,
    refetchInterval: (query) => (query.state.data ? 30000 : false),
  });
  const user = userQuery.data;
  const needsLogin = isWorkspace && userQuery.isSuccess && !user;

  const demo = useQuery({
    queryKey: ["demo"],
    queryFn: ({ signal }) => api("demo/flatmates", undefined, "GET", signal),
    enabled: pathname === "/demo",
    staleTime: 60000,
    refetchInterval: false,
  });

  const path = "households/" + id;
  const summaryParams = new URLSearchParams({ page: search.get("page") || "0" });
  const review = search.get("review");
  if (pathname.endsWith("/settlements") && review && /^[a-f0-9]{24}$/.test(review))
    summaryParams.set("review", review);
  const url = path + "?" + summaryParams;
  const householdKey = ["household", user?.id, path];
  const summaryKey = [...householdKey, "summary", url];

  const flatQuery = useQuery({
    queryKey: summaryKey,
    queryFn: ({ signal }) => api(url, undefined, "GET", signal),
    enabled: Boolean(user && id && !isSpecial),
    placeholderData: (previous, previousQuery) => {
      const [, previousUser, previousPath, , previousUrl] = previousQuery?.queryKey || [];
      if (previousUser === user?.id && previousPath === path && !summaryParams.has("review") && !previousUrl?.includes("&review=")) {
        return previous;
      }
    },
    retry: false,
    staleTime: 10000,
    refetchOnWindowFocus: true,
    refetchIntervalInBackground: false,
    refetchInterval: 30000,
  });
  const accessLost = [401, 403, 404].includes(flatQuery.error?.status);
  useEffect(() => {
    if (flatQuery.error?.status !== 401) return;
    client.removeQueries({ queryKey: ["household", user?.id] });
    client.setQueryData(["me"], null);
  }, [flatQuery.error, user?.id]);
  const flat = user && !accessLost ? flatQuery.data : null;

  const mutation = useWorkspaceMutation({ client, id, user, householdKey, summaryKey, notify, navigate, setInvites });
  useEffect(() => {
    if (needsLogin) replace("/login");
    else if (user && isAuthPage && !mutation.isPending) {
      replace(user.preferencesOnboardingPending ? "/onboarding" : "/households");
    } else if (user && isOnboarding && !user.preferencesOnboardingPending && !mutation.isPending) {
      replace("/households");
    }
  }, [user, isAuthPage, isOnboarding, needsLogin, mutation.isPending, replace]);
  useEffect(() => { if (!online) notify("You’re offline. Reconnect before saving.", "warning"); }, [online, notify]);

  const mutate = mutation.mutate;
  const run = useCallback(
    (vars) => {
      if (!online || mutation.isPending) return;
      if (preferences().sound) unlock();
      mutate(vars);
    },
    [online, mutation.isPending, mutate],
  );
  const handleLogout = useCallback(() => mutate({ path: "auth/logout", data: {} }), [mutate]);
  const handleOpenSettings = useCallback(() => navigate(`/households/${id}/settings`), [navigate, id]);

  const calm = theme.calm;
  const busy = mutation.isPending || !online;
  const savingExpense = mutation.isPending && ["POST", "PATCH"].includes(mutation.variables?.method)
    && /\/expenses(?:\/[^/]+)?$/.test(mutation.variables.path);
  const props = { user, run, busy, theme, calm, savingExpense };
  const showUserError = !isAuthPage && !isSpecial && userQuery.error;
  const showFlatError = user && id && !isSpecial && flatQuery.error;
  const accountPath = pathname === "/register" ? "auth/register" : "auth/login";
  const authError = !user && !isSpecial && mutation.variables?.path === accountPath ? mutation.error : null;
  const error = (authError ? null : mutation.error) || showUserError || showFlatError;
  const hasHouseholdNav = Boolean(id && !isSpecial && (user || userQuery.isPending));

  return (
    <main className={hasHouseholdNav ? "shell has-nav" : "shell"}>
      <AppHeader
        userName={user?.name}
        flatName={flat?.name}
        householdId={id && !isSpecial ? id : null}
        hasHousehold={Boolean(user && id)}
        showRailAccount={Boolean(flat && id && !isSpecial)}
        isOnboarding={isOnboarding}
        isSettings={pathname.endsWith("/settings")}
        busy={busy}
        onOpenSettings={handleOpenSettings}
        onOpenAppearance={theme.open}
        onLogout={handleLogout}
      />
      <AppBanners online={online} error={error} mutation={mutation} client={client} calm={calm} />
      {pathname === "/demo" ? (
        <Suspense fallback={<div className="center-loader"><MorphLoader label="Opening demo…" contained /></div>}>
          <DemoView demo={demo} showDemo={showDemo} busy={busy} theme={theme} onSelect={(name) => run({ path: "demo/flatmates", data: { name } })} />
        </Suspense>
      ) : pathname === "/design" ? (
        <Suspense fallback={<div className="center-loader"><MorphLoader label="Opening design gallery…" contained /></div>}>
          <States calm={calm} showDemo={showDemo} />
        </Suspense>
      ) : needsLogin || (user && isAuthPage) ? (
        <div className="center-loader"><MorphLoader label={needsLogin ? "Opening sign-in…" : "Opening SplitStay…"} contained /></div>
      ) : !user && showUserError ? (
        <Card><Empty icon="cloud_off">Couldn’t open your workspace</Empty></Card>
      ) : !user && (isAuthPage || !userQuery.isPending) ? (
        <Suspense fallback={<div className="center-loader"><MorphLoader label="Opening sign-in…" contained /></div>}>
          <AuthView pathname={pathname} props={props} pending={mutation.isPending} error={authError?.message} clearError={mutation.reset} showDemo={showDemo} />
        </Suspense>
      ) : userQuery.isPending ? (
        id && !isSpecial ? routeSkeleton(pathname) : pathname === "/households" ? <HouseListSkeleton /> : (
          <div className="center-loader"><MorphLoader label="Opening SplitStay…" contained /></div>
        )
      ) : isOnboarding ? (
        <Suspense fallback={<div className="center-loader"><MorphLoader label="Opening SplitStay…" contained /></div>}>
          <OnboardingView theme={theme} busy={busy} onContinue={() => run({ path: "auth/onboarding", method: "PATCH", data: {} })} />
        </Suspense>
      ) : !id ? (
        <Suspense fallback={<HouseListSkeleton />}>
          <House {...props} />
        </Suspense>
      ) : flatQuery.isPending && !flat ? (
        routeSkeleton(pathname)
      ) : (
        flat && (
          <Suspense fallback={routeSkeleton(pathname)}>
            <Flat key={user.id + ":" + id} {...props} path={path} flat={flat} busy={busy || flatQuery.isPlaceholderData} invite={invites[id] || null} onLogout={handleLogout} />
          </Suspense>
        )
      )}
    </main>
  );
}
