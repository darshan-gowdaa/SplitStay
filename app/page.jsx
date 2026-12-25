import Link from "next/link";
import { demoEnabled, site } from "./site";
import { Welcome } from "@ui/features/auth/Welcome";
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
    <main className="landing landing-expressive">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="landing-header">
        <b className="wordmark"><span className="material-symbols-rounded" aria-hidden="true">cottage</span>SplitStay</b>
        <div className="landing-nav">
          <Link className="cta-secondary" href="/login" prefetch={false}>
            Log in
          </Link>
        </div>
      </header>
      <div className="landing-hero">
        <div className="welcome">
          <h1>
            Share a home.
            <span>Split the bills.</span>
          </h1>
          <p className="hero-lead">
            Split rent and groceries in rupees, confirm repayments with your
            flatmates and take turns with chores.
          </p>
          <div className="action-row landing-actions">
            <Link className="cta" href="/register" prefetch={false}>
              Create account
            </Link>
            {showDemo && (
              <Link className="cta-secondary" href="/demo" prefetch={false}>
                Try live demo
              </Link>
            )}
          </div>
        </div>
        <Welcome />
      </div>
      <div className="landing-pillars">
        {[
          ["receipt_long", "Split shared bills", "Record who paid and split the total equally or by exact amounts, percentages, or shares."],
          ["handshake", "Settle up together", "See who owes what. Balances update when the receiver confirms a repayment."],
          ["event_repeat", "Take turns with chores", "Assign tasks, set up rotations, and see what’s due next."],
        ].map(([icon, title, description]) => (
          <section key={icon} className="pillar-card" data-feature={icon}>
            <span className="material-symbols-rounded" aria-hidden="true">{icon}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </section>
        ))}
      </div>
      <footer className="landing-footer">
        <small>Built by Darshan Gowda G S</small>
        <nav className="action-row" aria-label="Developer links">
          <a className="nav-quiet" href="https://github.com/darshan-gowdaa">GitHub</a>
          <a className="nav-quiet" href="https://www.darshan-gowdaa.tech/">Website</a>
        </nav>
      </footer>
    </main>
  );
}
