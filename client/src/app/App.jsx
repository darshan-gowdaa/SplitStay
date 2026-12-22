import { Button } from "../design-system/components/Button.jsx";
import { toggleTheme } from "../design-system/tokens/theme.js";

import "@fontsource-variable/roboto-flex";
import "material-symbols/rounded.css";
import { BrowserRouter, Link, useNavigate, useLocation } from "react-router";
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
    <BrowserRouter>
      <QueryClientProvider client={client}>
        <Screen />
      </QueryClientProvider>
    </BrowserRouter>
  );
}
function Screen() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const id = pathname.split("/")[2];
  const userQuery = useQuery({
    queryKey: ["me"],
    queryFn: () => api("auth/me"),
  });
  const user = userQuery.data;
  const path = "households/" + id;
  const url = path + "?page=" + (new URLSearchParams(search).get("page") || 0);
  const flatQuery = useQuery({
    queryKey: [user?.id, url],
    queryFn: () => api(url),
    enabled: !!user && !!id,
  });
  const flat = flatQuery.error ? null : flatQuery.data;
  const mutation = useMutation({
    mutationFn: ({ path, data, method }) => api(path, data, method),
    onSuccess: async (result, { path, done }) => {
      if (path === "auth/logout") {
        client.clear();
        navigate("/");
        return;
      }
      await client.invalidateQueries();
      if (result.id) navigate("/flat/" + result.id);
      else if (path.startsWith("auth/")) navigate("/");
      done?.();
    },
  });
  const props = { user, run: mutation.mutate, busy: mutation.isPending };
  const error = mutation.error || userQuery.error || flatQuery.error;
  return (
    <main className="shell">
      <header>
        <Link to="/">
          <span className="material-symbols-rounded" aria-hidden="true">
            cottage
          </span>
          SplitStay
        </Link>
        <Button variant="tonal" onClick={toggleTheme} aria-label="Switch theme">
          <span className="material-symbols-rounded" aria-hidden="true">
            contrast
          </span>
        </Button>
        {user && (
          <Button
            variant="outlined"
            onClick={() => mutation.mutate({ path: "auth/logout", data: {} })}
          >
            Log out
          </Button>
        )}
      </header>
      {error && <p role="alert">{error.message}</p>}
      {pathname === "/design" ? (
        <section>
          <h1>SplitStay design</h1>
          {["filled", "tonal", "outlined"].map((variant) => (
            <Button variant={variant} key={variant}>
              {variant}
            </Button>
          ))}
          <Button disabled>Disabled</Button>
          <label>
            Label
            <input placeholder="Field" />
          </label>
          <progress aria-label="Loading" />
          {["primary", "secondary", "tertiary", "error"].map((role) => (
            <section
              style={{
                background: "var(--color-" + role + ")",
                color: "var(--color-on-" + role + ")",
              }}
              key={role}
            >
              {role}
            </section>
          ))}
        </section>
      ) : userQuery.isPending || (flatQuery.isFetching && !flat) ? (
        <progress aria-label="Loading" />
      ) : !user ? (
        <>
          <div className="welcome">
            <span className="material-symbols-rounded" aria-hidden="true">
              holiday_village
            </span>
            <h1>
              Share a home.
              <br />
              Split the bills.
            </h1>
            <p>
              Track expenses, take turns with chores and settle up together.
            </p>
          </div>
          <Account key={pathname} register={pathname != "/login"} {...props} />
          <Link to={pathname === "/login" ? "/" : "/login"}>
            {pathname === "/login"
              ? "Create account"
              : "Already registered? Log in"}
          </Link>
        </>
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
