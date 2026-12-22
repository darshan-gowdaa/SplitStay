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
    refetchInterval: (query) => (query.state.data ? 15000 : false),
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
    queryKey: [user?.id, url],
    queryFn: () => api(url),
    enabled: Boolean(user && id),
    refetchInterval: 15000,
  });
  const flat = flatQuery.error ? null : flatQuery.data;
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
      await client.invalidateQueries();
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
  const props = {
    user,
    run: (vars) => {
      if (!online || mutation.isPending) return;
      if (preferences().sound) unlock();
      mutation.mutate(vars);
    },
    busy: mutation.isPending || !online,
    theme,
  };
  const showUserError = !isAuthPage && !isSpecial && userQuery.error;
  const error = mutation.error || showUserError || flatQuery.error;
  return (
    <main className="shell">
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
          <Action
            label="Appearance settings"
            icon="settings"
            onClick={theme.open}
          />
          {user && (
            <>
              <Avatar name={user.name} />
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
        <div role="alert" className="line">
          <span className="actions">
            <Icon name="wifi_off" />
            Offline · reconnect before saving changes.
          </span>
        </div>
      )}
      {error && (
        <div role="alert" className="line">
          <span>{error.message}</span>
          <Button
            variant="tonal"
            onClick={() => {
              mutation.reset();
              client.invalidateQueries();
            }}
          >
            Dismiss & refresh
          </Button>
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
          <h1>Explore Gulmohar House</h1>
          <p>
            Choose a fictional flatmate at Gulmohar House (Bengaluru). Changes
            reset when the demo server restarts.
          </p>
          {demo.isPending && (
            <m3e-loading-indicator aria-label="Loading flatmates" />
          )}
          <div className="choices">
            {demo.data?.people.map((name) => (
              <Button
                key={name}
                variant={name === "Ananya" ? "filled" : "tonal"}
                icon="person"
                disabled={mutation.isPending}
                onClick={() =>
                  mutation.mutate({ path: "demo/flatmates", data: { name } })
                }
              >
                {name}
              </Button>
            ))}
          </div>
          {demo.error && (
            <Empty icon="info">
              Demo mode runs locally via <code>npm run demo</code>.
            </Empty>
          )}
          <div className="actions">
            <Link href="/login">Log in with an account</Link>
            <Link href="/register">Create account</Link>
          </div>
        </Card>
      ) : pathname === "/design" ? (
        <States />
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
              <Link href="/demo">Try demo</Link>
            </div>
          </Card>
        </div>
      ) : userQuery.isPending || (user && id && flatQuery.isFetching && !flat) ? (
        <div className="center-loader">
          <m3e-loading-indicator aria-label="Loading" />
        </div>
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
              <Link href="/demo">Try demo</Link>
            </div>
          </Card>
        </div>
      ) : !id ? (
        <House {...props} />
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
