import Link from "next/link";
import { demoEnabled, site } from "./site";
import { HouseArt } from "@ui/app/HouseArt";
export const dynamic = "force-dynamic";
export function generateMetadata() {
  const origin = site();
  const title = "SplitStay | Shared expenses and chores for flatmates";
  const description =
    "Know what you owe, what needs doing and what’s happening at home. Split bills in rupees, confirm repayments and rotate chores.";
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
  const origin = site();
  const showDemo = demoEnabled();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SplitStay",
    applicationCategory: "FinanceApplication",
    operatingSystem: "Web",
    description:
      "Household expense splitting, receiver-confirmed repayments and rotating chores for flatmates in India.",
    ...(origin ? { url: origin } : {}),
  };
  return (
    <main className="landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="landing-header">
        <b className="wordmark">SplitStay</b>
        <div className="landing-nav">
          <Link className="nav-quiet" href="/households">
            My households
          </Link>
          <Link className="nav-quiet" href="/login">
            Log in
          </Link>
        </div>
      </header>
      <div className="auth landing-hero">
        <div className="welcome">
          <h1>
            Share a home.
            <br />
            Split the bills.
          </h1>
          <p className="hero-lead">
            Split rent and groceries in rupees, confirm repayments with your
            flatmates and take turns with chores.
          </p>
          <div className="action-row landing-actions">
            <Link className="cta" href="/register">
              Create account
            </Link>
            {showDemo && (
              <Link className="cta-secondary" href="/demo">
                Try live demo
              </Link>
            )}
          </div>
        </div>
        <div className="landing-art">
          <HouseArt />
        </div>
      </div>
      <div className="grid landing-pillars">
        <section className="pillar-card">
          <h2>See who owes what</h2>
          <p>
            Split a ₹900 dinner three ways or enter each person’s share. Once
            the receiver confirms a payment, everyone’s balance updates.
          </p>
        </section>
        <section className="pillar-card">
          <h2>Take turns at home</h2>
          <p>
            Rotate kitchen duty each week and turn a shared shopping list into
            expenses. When someone moves out, print a final statement.
          </p>
        </section>
      </div>
      <footer className="landing-footer">
        <small>SplitStay · Household ledger in INR</small>
        <div className="action-row">
          {showDemo && (
            <Link className="nav-quiet" href="/demo">
              Live demo
            </Link>
          )}
          <Link className="nav-quiet" href="/login">
            Log in
          </Link>
          <Link className="nav-quiet" href="/register">
            Create account
          </Link>
        </div>
      </footer>
    </main>
  );
}
