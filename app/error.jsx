"use client";
import Link from "next/link";
export default function ErrorPage({ reset }) {
  return (
    <main className="fallback">
      <h1>Couldn’t open this page</h1>
      <p>Something went wrong while loading this view.</p>
      <div className="actions">
        <button className="cta" type="button" onClick={reset}>
          Try again
        </button>
        <Link href="/">Return to SplitStay</Link>
      </div>
    </main>
  );
}
