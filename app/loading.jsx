export default function Loading({ variant = "dashboard" } = {}) {
  const dashboard = variant === "dashboard";
  const bills = variant === "bills";
  const settle = variant === "settle";
  const chores = variant === "chores";
  const profile = variant === "profile";
  const settings = variant === "settings";
  const household =
    dashboard || bills || settle || chores || profile || settings || variant === "household";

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
      <main className={household ? "shell has-nav ssr-shell" : "shell ssr-shell"}>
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
        {dashboard && (
          <>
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
          </>
        )}
        {bills && (
          <div className="ssr-skel-list" aria-hidden="true">
            <div className="ssr-skel-bar" />
            <div className="ssr-skel-search" />
            <div className="ssr-skel-row-bill" />
            <div className="ssr-skel-row-bill" />
            <div className="ssr-skel-row-bill" />
            <div className="ssr-skel-row-bill" />
          </div>
        )}
        {profile && (
          <div className="ssr-skel-list" aria-hidden="true">
            <div className="ssr-skel-profile-hero" />
            <div className="ssr-skel-bento-main">
              <div className="ssr-skel-card" />
              <div className="ssr-skel-card" />
            </div>
          </div>
        )}
        {(settle || chores || settings) && (
          <div className="ssr-skel-bento-main" aria-hidden="true">
            <div className="ssr-skel-card" />
            <div className="ssr-skel-card" />
          </div>
        )}
        {!dashboard && !bills && !profile && !settle && !chores && !settings && (
          <div className="ssr-skel-list" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <div className="ssr-skel-card-row" key={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
