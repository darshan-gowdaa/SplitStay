"use client";
import dynamic from "next/dynamic";
import Loading from "./loading";
// M3E registers custom elements using browser-only globals.
const Workspace = dynamic(() => import("@ui/app/App").then((m) => m.App), {
  ssr: false,
  loading: Loading,
});
export default Workspace;
