import Link from "next/link";
import { site } from "./site";
import { HouseArt } from "@ui/app/HouseArt";
export const dynamic = "force-dynamic";
export function generateMetadata() {
  const origin = site();
  const title = "SplitStay | Shared expenses and chores for flatmates";
  const description =
    "Split shared bills in rupees, track who owes whom and take turns with chores. Built for flatmates in India.";
  return {
    title: { absolute: title },
    description,
    robots: { index: true, follow: true },
    alternates: origin ? { canonical: origin } : undefined,
    openGraph: {
      title,
      description,
      siteName: "SplitStay",
      type: "website",
      locale: "en_IN",
      url: origin || undefined,
    },
    twitter: { card: "summary", title, description },
  };
}
export default function Home() {
  return (
    <main className="landing">
      <header>
        <b>SplitStay</b>
        <Link href="/login">Log in</Link>
      </header>
      <div className="auth">
        <div className="welcome">
          <h1>
            Share a home.
            <br />
            Split the bills.
          </h1>
          <p>
            Track shared expenses in rupees, take turns with chores and settle
            up together.
          </p>
          <div className="actions">
            <Link className="cta" href="/register">
              Create account
            </Link>
            <Link href="/households">My households</Link>
          </div>
        </div>
        <HouseArt />
      </div>
      <div className="grid">
        <section>
          <h2>See who owes what</h2>
          <p>
            Split rent, groceries and utilities equally, by shares, by
            percentage or in exact amounts. Confirm repayments together.
          </p>
        </section>
        <section>
          <h2>Take turns at home</h2>
          <p>
            Rotate weekly chores, share a shopping list and print a move-out
            statement when it’s time to leave.
          </p>
        </section>
      </div>
    </main>
  );
}
