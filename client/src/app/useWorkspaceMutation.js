import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/http.js";
import { feedback, notice } from "../lib/feedback.js";
import { applyOptimisticUpdate, isOptimisticResource } from "./optimistic.js";

export const SESSION_CHANGE_KEY = "splitstay-session-change";

function signalSessionChange() {
  try {
    localStorage.setItem(SESSION_CHANGE_KEY, crypto.randomUUID());
  } catch {
    // Session checks still run on navigation and window focus.
  }
}

export function useWorkspaceMutation({
  client,
  id,
  user,
  householdKey,
  summaryKey,
  notify,
  navigate,
  setInvites,
}) {
  return useMutation({
    networkMode: "always",
    mutationFn: ({ path: reqPath, data, method }) => api(reqPath, data, method),
    onMutate: async ({ path: resource, data, method }) => {
      if (!isOptimisticResource(resource, id)) return;
      await client.cancelQueries({ queryKey: summaryKey, exact: true });
      const previous = client.getQueryData(summaryKey);
      const next = applyOptimisticUpdate(previous, resource, data, method, user);
      if (!next) return;
      client.setQueryData(summaryKey, next);
      return { key: summaryKey, previous };
    },
    onError: (error, _variables, optimistic) => {
      if (optimistic) client.setQueryData(optimistic.key, optimistic.previous);
      notify(error.message, "error");
    },
    onSuccess: async (result, variables) => {
      const { path: reqPath, method, done } = variables;
      if (reqPath === "auth/onboarding") {
        client.setQueryData(["me"], (me) => me && { ...me, preferencesOnboardingPending: false });
        navigate("/households");
        return;
      }
      if (reqPath.startsWith("auth/") || reqPath === "demo/flatmates") {
        signalSessionChange();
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
        navigate(client.getQueryData(["me"])?.preferencesOnboardingPending ? "/onboarding" : "/households");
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
        notify(text, icon === "schedule" || icon === "cancel" ? "warning" : "success");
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
        notify(reqPath.endsWith("/join") ? "You joined the household" : "Household created");
        navigate("/households/" + result.id);
      }
      done?.();
    },
  });
}
