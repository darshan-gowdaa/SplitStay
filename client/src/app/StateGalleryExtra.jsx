import Link from "next/link";
import {
  Button,
  CalloutBanner,
  Card,
  DashboardSkeleton,
  Empty,
  Icon,
  ListSkeleton,
  MorphLoader,
  StatusBadge,
} from "../design-system/components/Button.jsx";

export function StatesLedgerAndFeedback({
  rows,
  totalCount,
  search,
  onSearch,
  showDemo,
}) {
  return (
    <div className="side-stack">
      <Card>
        <div className="gallery-section">
          <div>
            <h2>Ledger &amp; segmented list</h2>
            <small role="status">{rows.length} of {totalCount} expenses</small>
          </div>
          <m3e-search-bar clearable onclear={() => onSearch("")} clear-label="Clear filter">
            <Icon name="search" slot="leading" />
            <input slot="input" aria-label="Search demo" placeholder="Search expenses" value={search} onChange={(e) => onSearch(e.target.value)} />
          </m3e-search-bar>
          <div className="ledger-list">
            {!rows.length && (
              <Empty icon="search_off" action={<Button variant="text" onClick={() => onSearch("")}>Clear search</Button>}>
                No matching expenses
              </Empty>
            )}
            {rows.map((row) => (
              <div className="ledger-row" key={row.id}>
                <span className="tile"><Icon name={row.icon} /></span>
                <div className="row-main">
                  <b>{row.title}</b>
                  <div className="meta-row">
                    <span className="meta-item">{row.who}</span>
                    <span className="meta-item num">{row.date}</span>
                    <span className={"status-inline " + row.tone}>
                      <span className="status-dot" aria-hidden="true" />
                      {row.status}
                    </span>
                  </div>
                </div>
                <b className="row-amount num">{row.amount}</b>
              </div>
            ))}
          </div>
          <m3e-list variant="segmented" className="seg-list">
            <m3e-list-item>
              <Icon slot="leading" name="receipt_long" />
              Segmented list item
              <span slot="supporting-text">M3E grouped surface</span>
              <b slot="trailing" className="num">₹420.00</b>
            </m3e-list-item>
          </m3e-list>
        </div>

        <m3e-divider />

        <div className="gallery-section">
          <h2>Progress &amp; banners</h2>
          <div className="actions">
            <MorphLoader label="Syncing" contained />
            <m3e-linear-progress-indicator variant="flat" aria-label="Saving" indeterminate />
          </div>
          <CalloutBanner variant="secondary" icon="info" label="External records">
            SplitStay records payments made outside the app
          </CalloutBanner>
          <CalloutBanner variant="error" icon="error" label="Validation error">
            Exact split mismatch: ₹120.00 left to assign
          </CalloutBanner>
          <CalloutBanner variant="tertiary" icon="wifi_off" label="Offline">
            Reconnect before saving changes
          </CalloutBanner>
        </div>

        <m3e-divider />

        <div className="gallery-section">
          <h2>Financial &amp; chore states</h2>
          <div className="meta-row">
            <span className="status-inline pos"><span className="status-dot" aria-hidden="true" />Confirmed</span>
            <span className="status-inline warn"><span className="status-dot" aria-hidden="true" />Pending</span>
            <span className="status-inline neg"><span className="status-dot" aria-hidden="true" />Overdue · Yesterday</span>
            <span className="status-inline neutral"><span className="status-dot" aria-hidden="true" />Due tomorrow</span>
          </div>
          <div className="choices">
            <StatusBadge tone="pos" icon="done_all">All settled</StatusBadge>
            <StatusBadge tone="warn" icon="schedule">Due today</StatusBadge>
            <StatusBadge tone="neg" icon="flag">Disputed</StatusBadge>
            <StatusBadge tone="neutral" icon="attach_file">Receipt attached</StatusBadge>
          </div>
          <div className="split-preview num">Gets back ₹1,250.00 · Owes ₹640.50 · Zero ₹0.00</div>
          <div className="actions">
            <Icon name="keyboard" />
            <span className="meta-row">
              <kbd className="keycap">n</kbd> new
              <kbd className="keycap">/</kbd> search
              <kbd className="keycap">?</kbd> help
            </span>
          </div>
          <Empty icon="receipt_long" action={showDemo && <Link href="/demo">Open demo</Link>}>
            No expenses on this page
          </Empty>
        </div>
      </Card>

      <Card>
        <div className="gallery-section">
          <div>
            <h2>Skeleton loading</h2>
            <small>Reserved heights prevent layout shift</small>
          </div>
          <div className="profile-hero-row">
            <m3e-skeleton animation="wave" shape="circular" className="skel-av-hero" />
            <div className="skel-stack">
              <m3e-skeleton animation="wave" shape="rounded" className="skel-title" />
              <m3e-skeleton animation="wave" shape="rounded" className="skel-line short" />
            </div>
          </div>
          <div className="kpi-grid">
            <m3e-skeleton animation="wave" shape="rounded" className="skel-kpi" />
            <m3e-skeleton animation="wave" shape="rounded" className="skel-kpi" />
          </div>
          <ListSkeleton rows={3} />
          <m3e-divider />
          <small>Dashboard bento skeleton preview</small>
          <DashboardSkeleton />
        </div>
      </Card>
    </div>
  );
}
