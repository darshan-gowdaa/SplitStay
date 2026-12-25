import "@m3e/web/skeleton";
import "@m3e/web/card";

function Skel({ className, shape = "rounded" }) {
  return <m3e-skeleton animation="wave" shape={shape} className={className} />;
}

function SkelCard({ children }) {
  return (
    <m3e-card variant="filled" className="skel-panel">
      <div className="pad">{children}</div>
    </m3e-card>
  );
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="skel-list" role="status" aria-label="Loading items">
      {Array.from({ length: rows }, (_, i) => (
        <div className="skel-row" key={i}>
          <Skel shape="circular" className="skel-av-lg" />
          <div className="skel-stack">
            <Skel className="skel-line" />
            <Skel className="skel-line short" />
          </div>
          <Skel className="skel-amt" />
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="skel-page bento-dashboard" role="status" aria-label="Loading household">
      <div className="line intro workspace-intro">
        <div className="skel-stack">
          <Skel className="skel-kicker" />
          <Skel className="skel-title" />
        </div>
        <div className="stack">
          {[0, 1, 2].map((i) => <Skel key={i} shape="circular" className="skel-av" />)}
        </div>
      </div>
      <div className="bento-top">
        <Skel className="skel-hero" />
        <Skel className="skel-hero ssr-skel-month" />
      </div>
      <div className="bento-main">
        <SkelCard><Skel className="skel-card-title" /><ListSkeleton rows={4} /></SkelCard>
        <SkelCard><Skel className="skel-card-title" /><ListSkeleton rows={3} /></SkelCard>
      </div>
    </div>
  );
}

export function BillsSkeleton() {
  return (
    <div className="skel-page" role="status" aria-label="Loading expenses">
      <div className="line view-switch-bar">
        <Skel className="skel-seg-bar" />
        <Skel className="skel-btn" />
      </div>
      <Skel className="skel-search" />
      <div className="skel-chip-row">
        {[0, 1, 2, 3].map((i) => <Skel key={i} className="skel-chip" />)}
      </div>
      <div className="skel-list">
        {[0, 1, 2, 3].map((i) => <Skel key={i} className="skel-bill-row" />)}
      </div>
    </div>
  );
}

export function SettleSkeleton() {
  return (
    <div className="grid" role="status" aria-label="Loading settlements">
      <SkelCard><Skel className="skel-card-title" /><Skel className="skel-callout" /><ListSkeleton rows={3} /></SkelCard>
      <SkelCard><Skel className="skel-card-title" /><ListSkeleton rows={3} /></SkelCard>
    </div>
  );
}

export function ChoresSkeleton() {
  return (
    <div className="grid chores" role="status" aria-label="Loading chores">
      <SkelCard>
        <Skel className="skel-card-title" />
        <Skel className="skel-seg-bar wide" />
        <div className="skel-list">
          {[0, 1, 2].map((i) => <Skel key={i} className="skel-chore-card" />)}
        </div>
      </SkelCard>
      <SkelCard>
        <Skel className="skel-card-title" />
        <Skel className="skel-field" /><Skel className="skel-field" /><Skel className="skel-field" />
        <Skel className="skel-btn wide" />
      </SkelCard>
    </div>
  );
}

export function FlatSkeleton() {
  return (
    <div className="skel-page flat-stack" role="status" aria-label="Loading flat details">
      <SkelCard><Skel className="skel-card-title" /><ListSkeleton rows={3} /></SkelCard>
      <SkelCard>
        <Skel className="skel-card-title" />
        <div className="inline-form"><Skel className="skel-field" /><Skel className="skel-btn" /></div>
      </SkelCard>
      <SkelCard><Skel className="skel-card-title" /><ListSkeleton rows={2} /></SkelCard>
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="settings-page skel-page" role="status" aria-label="Loading settings">
      <Skel className="skel-tabs" />
      <Skel className="skel-preview" />
      <div className="settings-grid">
        {[0, 1].map((card) => (
          <SkelCard key={card}>
            <Skel className="skel-card-title" />
            <div className="skel-list">
              {[0, 1, 2, 3].map((row) => <Skel key={row} className="skel-setting-row" />)}
            </div>
          </SkelCard>
        ))}
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="skel-page flat-stack" role="status" aria-label="Loading profile">
      <SkelCard>
        <div className="row">
          <Skel shape="circular" className="skel-av-profile" />
          <div className="skel-stack"><Skel className="skel-title" /><Skel className="skel-line short" /></div>
        </div>
      </SkelCard>
      <SkelCard>
        <Skel className="skel-card-title" />
        <div className="skel-upi-row">
          <div className="skel-stack"><Skel className="skel-field" /><Skel className="skel-btn" /></div>
          <Skel className="skel-qr" />
        </div>
      </SkelCard>
      <SkelCard><Skel className="skel-card-title" /><ListSkeleton rows={3} /></SkelCard>
    </div>
  );
}

export function DemoGridSkeleton({ count = 5 }) {
  return (
    <div className="demo-grid" role="status" aria-label="Loading demo flatmates">
      {Array.from({ length: count }, (_, i) => (
        <div className={`demo-person skel-demo${i === 0 ? " is-admin" : ""}`} key={i}>
          <span className="demo-avatar-frame skel-demo-ring">
            <span className="demo-skel-shape demo-skel-av" aria-hidden="true" />
          </span>
          <span className="demo-skel-shape demo-skel-name" aria-hidden="true" />
          <span className="demo-skel-shape demo-skel-pill" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}

export function HouseListSkeleton() {
  return (
    <div className="skel-page" role="status" aria-label="Loading households">
      <Skel className="skel-title" />
      <Skel className="skel-line short" />
      <div className="skel-list"><Skel className="skel-house-row" /><Skel className="skel-house-row" /></div>
      <div className="grid"><Skel className="skel-card" /><Skel className="skel-card" /></div>
    </div>
  );
}
