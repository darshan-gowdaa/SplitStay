"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import "@ui/design-system/tokens/global.css";
import "@ui/design-system/tokens/workspace-surfaces.css";
import Loading from "./loading";

// M3E registers custom elements using browser-only globals.
const Workspace = dynamic(() => import("@ui/app/App").then((m) => m.App), {
  ssr: false,
  loading: WorkspaceLoading,
});

function pickVariant(path) {
  if (!path) return "list";
  if (path === "/login" || path === "/register") return "auth";
  if (/^\/households\/[^/]+$/.test(path)) return "dashboard";
  if (path.endsWith("/expenses")) return "bills";
  if (path.endsWith("/settlements")) return "settle";
  if (path.endsWith("/chores")) return "chores";
  if (path.endsWith("/profile")) return "profile";
  if (path.endsWith("/settings")) return "settings";
  if (path.startsWith("/households/")) return "household";
  return "list";
}

function WorkspaceLoading() {
  return <Loading variant={pickVariant(usePathname())} />;
}

export default Workspace;
