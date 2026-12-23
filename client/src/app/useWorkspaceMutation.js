import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/http.js";
import { feedback, notice } from "../lib/feedback.js";

export function useWorkspaceMutation({
  client,
  id,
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
}
