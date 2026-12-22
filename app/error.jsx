"use client";
export default function ErrorPage({ reset }) {
  return (
    <main className="fallback">
      <h1>Couldn’t open this page</h1>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
