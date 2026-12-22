export default function Loading() {
  return (
    <main className="loading" role="status" aria-live="polite" aria-label="Loading SplitStay">
      <div className="ssr-skel-bar" />
      <div className="ssr-skel-hero" />
      <div className="ssr-skel-grid">
        <div className="ssr-skel-card" />
        <div className="ssr-skel-card" />
      </div>
    </main>
  );
}
