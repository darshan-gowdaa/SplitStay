import { States } from "./States.jsx";
import { useSyncExternalStore } from "react";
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
  defaultOptions: { queries: { retry: false, refetchInterval: 15000 } },
});
export function App() {
  return (
    <QueryClientProvider client={client}>
      <Appearance>{(settings) => <Screen settings={settings} />}</Appearance>
    </QueryClientProvider>
  );
}
function Screen({ settings }) {
  const online = useSyncExternalStore(subscribe, () =>
    onlineManager.isOnline(),
  );
  const { push: navigate } = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const { householdId: id } = useParams();
  const userQuery = useQuery({
    queryKey: ["me"],
    queryFn: () => api("auth/session"),
  });
  const user = userQuery.error ? null : userQuery.data;
  const demo = useQuery({
    queryKey: ["demo"],
    queryFn: () => api("demo/flatmates"),
    enabled: pathname === "/demo",
    refetchInterval: false,
  });
  const path = "households/" + id;
  const url = path + "?page=" + (new URLSearchParams(search).get("page") || 0);
  const flatQuery = useQuery({
    queryKey: [user?.id, url],
    queryFn: () => api(url),
    enabled: !!user && !!id,
  });
  const flat = flatQuery.error ? null : flatQuery.data;
  const mutation = useMutation({
    networkMode: "always",
    mutationFn: ({ path, data, method }) => api(path, data, method),
    onSuccess: async (result, variables) => {
      const { path, done } = variables;
      if (
        result.ok &&
        path.startsWith("households/") &&
        notice(variables)[0] === "check_circle"
      )
        feedback();
      if (path === "auth/logout") {
        client.setQueryData(["me"], null);
        client.removeQueries({ predicate: (q) => q.queryKey.length > 1 });
        navigate("/register");
        return;
      }
      await client.invalidateQueries();
      if (result.id) navigate("/households/" + result.id);
      else if (path.startsWith("auth/")) navigate("/households");
      done?.();
    },
  });
  const props = {
    user,
    run: (vars) => {
      if (!online || mutation.isPending) return;
      if (preferences().sound) unlock();
      mutation.mutate(vars);
    },
    busy: mutation.isPending || !online,
  };
  const message =
    mutation.isSuccess &&
    user &&
    mutation.data?.ok &&
    mutation.variables.path.startsWith(path + "/") &&
    mutation.variables.path.startsWith("households/")
      ? notice(mutation.variables)
      : null;
  const error = mutation.error || userQuery.error || flatQuery.error;
  return (
    <main className="shell">
      <header>
        <Link href="/households">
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
            onClick={settings}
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
          <Icon name="wifi_off" />
          Offline · reconnect before saving changes.
        </div>
      )}
      {error && (
        <div role="alert" className="line">
          {error.message}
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
      {message && (
        <m3e-snackbar
          key={mutation.submittedAt}
          open
          dismissible
          duration={3500}
        >
          <div role="status" className="actions">
            <motion.span
              initial={{ scale: 0.6, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
            >
              <Icon name={message[0]} />
            </motion.span>
            {message[1]}
          </div>
        </m3e-snackbar>
      )}
      {pathname === "/demo" ? (
        <Card>
          <h1>Explore Gulmohar House</h1>
          <p>
            Choose a fictional flatmate. Changes last until the demo restarts.
          </p>
          {demo.isPending && (
            <m3e-loading-indicator aria-label="Loading flatmates" />
          )}
          {demo.data?.people.map((name) => (
            <Button
              key={name}
              disabled={mutation.isPending}
              onClick={() =>
                mutation.mutate({ path: "demo/flatmates", data: { name } })
              }
            >
              {name}
            </Button>
          ))}
          {demo.error && <Empty>Demo unavailable on this server</Empty>}
        </Card>
      ) : pathname === "/design" ? (
        <States />
      ) : userQuery.isPending || (flatQuery.isFetching && !flat) ? (
        <m3e-loading-indicator aria-label="Loading" />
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
              Track expenses, take turns with chores and settle up together.
            </p>
          </div>
          <Card>
            <Account
              key={pathname}
              register={pathname === "/register"}
              {...props}
            />
            <Link href={pathname === "/login" ? "/register" : "/login"}>
              {pathname === "/login"
                ? "Create account"
                : "Already registered? Log in"}
            </Link>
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
            code={
              mutation.variables?.path === path + "/invites"
                ? mutation.data?.code
                : null
            }
          />
        )
      )}
    </main>
  );
}
