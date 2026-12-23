import Link from "next/link";
import { site } from "./site";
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
            Know what you owe, what needs doing and what’s happening at home.
            Built for Indian flatmates in INR.
          </p>
          <div className="actions">
            <Link className="cta" href="/register">
              Create account
            </Link>
            <Link href="/households">My households</Link>
            <Link href="/demo">Try live demo</Link>
          </div>
        </div>
        <HouseArt />
      </div>
      <div className="grid">
        <section>
          <h2>See who owes what</h2>
          <p>
            Split rent, groceries and utilities equally, by shares, by
            percentage or in exact paise amounts. Confirm external repayments
            together so balances stay accurate.
          </p>
        </section>
        <section>
          <h2>Take turns at home</h2>
          <p>
            Rotate daily, weekly, fortnightly or monthly chores, share a
            shopping list, export safe CSVs and print a move-out statement when
            someone leaves.
          </p>
        </section>
      </div>
    </main>
  );
}
