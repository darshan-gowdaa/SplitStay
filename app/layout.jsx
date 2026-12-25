export const dynamic = "force-dynamic";
import { demoEnabled, site } from "./site";
import { cookies } from "next/headers";
import "./google-sans.css";
import "./material-symbols.css";
import "@ui/design-system/tokens/global.css";
import "@ui/design-system/tokens/workspace-surfaces.css";
import Scrollbars from "./Scrollbars";
const VALID_MODES = new Set(["auto", "light", "dark", "dusk", "oled"]);
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#255cba" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1018" },
  ],
};
export function generateMetadata() {
  const origin = site();
  return {
    metadataBase: origin ? new URL(origin) : undefined,
    applicationName: "SplitStay",
    title: {
      default: "SplitStay | Shared expenses and chores for flatmates",
      template: "%s | SplitStay",
    },
    description:
      "Split rent and shared bills in rupees, track repayments and rotate household chores with your flatmates.",
    robots: { index: false, follow: false },
    appleWebApp: { title: "SplitStay" },
  };
}
export default async function RootLayout({ children }) {
  const store = await cookies();
  const rawMode = store.get("splitstay_mode")?.value;
  const mode = VALID_MODES.has(rawMode) ? rawMode : "light";
  const colorScheme =
    mode === "auto" ? "light dark" : mode === "light" ? "light" : "dark";
  return (
    <html
      lang="en-IN"
      data-mode={mode}
      data-demo={demoEnabled()}
      style={{ colorScheme }}
    >
      <head>
        <link
          rel="preload"
          href="/fonts/material-symbols-rounded.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body><Scrollbars />{children}</body>
    </html>
  );
}
