import { useEffect, useRef } from "react";

const GO_MAP = { h: "Home", b: "Bills", s: "Settle", c: "Chores", f: "Flat" };

export function useFlatShortcuts(go, setShowKeys) {
  const gPending = useRef(false);
  const gTimer = useRef(null);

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
        if (GO_MAP[k]) {
          e.preventDefault();
          go({ tab: GO_MAP[k] });
        }
        return;
      }
      if (k === "g") {
        gPending.current = true;
        clearTimeout(gTimer.current);
        gTimer.current = setTimeout(() => { gPending.current = false; }, 1200);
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
  }, [go, setShowKeys]);
}

export function resourcePath(kind, rid, method, data) {
  switch (kind) {
    case "discussion":
      return "expenses/" + rid + "/discussion";
    case "monthly":
      return "expenses/" + rid + "/recurrence";
    case "payments":
      return rid ? "settlements/" + rid : "settlements";
    case "shopping":
      return rid ? (method === "DELETE" ? "shopping-items/" + rid : "shopping-items/" + rid + "/purchase") : "shopping-items";
    case "chores":
      return rid ? (method === "DELETE" || (method === "PATCH" && data?.uid) ? "chores/" + rid : "chores/" + rid + "/completion") : "chores";
    case "notes":
      return rid ? "notes/" + rid : "notes";
    default:
      return kind + (rid ? "/" + rid : "");
  }
}
