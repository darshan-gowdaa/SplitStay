export const dynamic = "force-dynamic";
import { demoEnabled } from "./site";
import { cookies } from "next/headers";
import "@fontsource-variable/roboto-flex";
import "material-symbols/rounded.css";
import "@ui/design-system/tokens/global.css";
const VALID_MODES = new Set(["auto", "light", "dark", "dusk", "oled"]);
export const metadata = {
  title: {
    default: "SplitStay | Shared expenses and chores for flatmates",
    template: "%s | SplitStay",
  },
  description:
    "Split rent and shared bills in rupees, track repayments and rotate household chores with your flatmates.",
  robots: { index: false, follow: false },
};
export default async function RootLayout({ children }) {
  const store = await cookies();
  const rawMode = store.get("splitstay_mode")?.value;
  const mode = VALID_MODES.has(rawMode) ? rawMode : "auto";
  const colorScheme =
    mode === "auto" ? "light dark" : mode === "light" ? "light" : "dark";
  return (
    <html
      lang="en-IN"
      data-mode={mode}
      data-demo={demoEnabled()}
      style={{ colorScheme }}
    >
      <body>{children}</body>
    </html>
  );
}
