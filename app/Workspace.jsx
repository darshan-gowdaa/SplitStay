"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import Loading from "./loading";
// M3E registers custom elements using browser-only globals.
const Workspace = dynamic(() => import("@ui/app/App").then((m) => m.App), {
  ssr: false,
  loading: WorkspaceLoading,
});

function WorkspaceLoading() {
  const path = usePathname();
  const auth = path === "/login" || path === "/register";
  const dashboard = /^\/households\/[^/]+$/.test(path || "");
  const household = path?.startsWith("/households/");
  return (
    <Loading
      variant={
        auth
          ? "auth"
          : dashboard
            ? "dashboard"
            : household
              ? "household"
              : "list"
      }
    />
  );
}
export default Workspace;
