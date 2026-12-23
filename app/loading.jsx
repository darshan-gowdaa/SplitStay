export default function Loading({ variant = "dashboard" } = {}) {
  const dashboard = variant === "dashboard";
  const household = dashboard || variant === "household";
  return (
    <div
      className="ssr-loading-shell"
      data-layout={variant}
      role="status"
      aria-live="polite"
      aria-label="Loading SplitStay"
    >
      {household && (
        <aside className="ssr-skel-rail" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <div className="ssr-skel-dot" key={i} />
          ))}
        </aside>
      )}
      <main
        className={household ? "shell has-nav ssr-shell" : "shell ssr-shell"}
      >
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
        {dashboard ? (
          <div className="ssr-skel-bento-top">
            <div className="ssr-skel-hero" />
            <div className="ssr-skel-kpi-grid">
              <div className="ssr-skel-kpi" />
              <div className="ssr-skel-kpi" />
              <div className="ssr-skel-kpi" />
              <div className="ssr-skel-kpi" />
            </div>
          </div>
        ) : (
          <div className="ssr-skel-list" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <div className="ssr-skel-card" key={i} />
            ))}
          </div>
        )}
        {dashboard && (
          <div className="ssr-skel-bento-main">
            <div className="ssr-skel-card" />
            <div className="ssr-skel-card" />
          </div>
        )}
      </main>
    </div>
  );
}
