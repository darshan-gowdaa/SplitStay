export const dynamic = "force-dynamic";
import "@fontsource-variable/roboto-flex";
import "material-symbols/rounded.css";
import "@ui/design-system/tokens/global.css";
export const metadata = {
  title: {
    default: "SplitStay | Shared expenses and chores for flatmates",
    template: "%s | SplitStay",
  },
  description:
    "Split rent and shared bills in rupees, track repayments and rotate household chores with your flatmates.",
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
