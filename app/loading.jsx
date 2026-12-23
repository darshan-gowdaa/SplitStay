export default function Loading() {
  return (
    <div className="ssr-loading-shell" role="status" aria-live="polite" aria-label="Loading SplitStay">
      <aside className="ssr-skel-rail" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div className="ssr-skel-dot" key={i} />
        ))}
      </aside>
      <main className="shell has-nav ssr-shell">
        <div className="ssr-skel-header">
          <div className="ssr-skel-brand" />
          <div className="ssr-skel-head-actions">
            <div className="ssr-skel-pill" />
            <div className="ssr-skel-circle" />
            <div className="ssr-skel-circle" />
          </div>
        </div>
        <div className="ssr-skel-title-row">
          <div className="ssr-skel-kicker" />
          <div className="ssr-skel-title" />
        </div>
        <div className="ssr-skel-bento-top">
          <div className="ssr-skel-hero" />
          <div className="ssr-skel-kpi-grid">
            <div className="ssr-skel-kpi" />
            <div className="ssr-skel-kpi" />
            <div className="ssr-skel-kpi" />
            <div className="ssr-skel-kpi" />
          </div>
        </div>
        <div className="ssr-skel-bento-main">
          <div className="ssr-skel-card" />
          <div className="ssr-skel-card" />
        </div>
      </main>
    </div>
  );
}
