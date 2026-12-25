import { memo, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Button, Icon } from "../design-system/components/Button.jsx";

const TABS = [
  ["Home", "home"],
  ["Bills", "receipt_long"],
  ["Settle", "handshake"],
  ["Chores", "task_alt"],
  ["Flat", "group"],
];
const ACCOUNT_TABS = [
  ["Profile", "account_circle"],
  ["Settings", "settings", "Household settings"],
];

function NavItems({ items = TABS, tab, onSelect }) {
  return items.map(([title, icon, label = title]) => (
    <m3e-nav-item
      key={title}
      data-destination={title}
      aria-label={label}
      aria-current={title === tab ? "page" : undefined}
      selected={title === tab}
      onClick={() => onSelect(title)}
    >
      <Icon slot="icon" name={icon} />
      <Icon slot="selected-icon" name={icon} filled />
      {title}
    </m3e-nav-item>
  ));
}

function DesktopRail({ tab, onSelect, onLogout, busy, calm }) {
  const rail = useRef(null);
  const [indicatorY, setIndicatorY] = useState(null);

  useLayoutEffect(() => {
    const container = rail.current;
    const selected = container.querySelector(`[data-destination="${tab}"]`);
    if (!selected) return;
    function measure() {
      if (!container.clientHeight) return;
      setIndicatorY(selected.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    container.querySelectorAll("m3e-nav-rail").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [tab]);

  return (
    <div className="desktop-rail" ref={rail}>
      {indicatorY !== null && (
        <motion.span
          className="desktop-rail-indicator"
          data-active={tab}
          aria-hidden="true"
          initial={false}
          animate={{ y: indicatorY }}
          transition={calm ? { duration: 0 } : undefined}
        />
      )}
      <m3e-nav-rail aria-label="Household pages">
        <NavItems tab={tab} onSelect={onSelect} />
      </m3e-nav-rail>
      <div className="desktop-rail-account">
        <m3e-nav-rail aria-label="Account pages">
          <NavItems items={ACCOUNT_TABS} tab={tab} onSelect={onSelect} />
        </m3e-nav-rail>
        <Button className="desktop-rail-logout" variant="text" onClick={onLogout} disabled={busy}>
          <span className="desktop-rail-logout-label"><Icon name="logout" />Log out</span>
        </Button>
      </div>
    </div>
  );
}

export const HouseholdNav = memo(function HouseholdNav({ tab, onSelect, onLogout, busy, calm }) {
  return (
    <nav aria-label="Household" className="household-nav">
      <DesktopRail tab={tab} onSelect={onSelect} onLogout={onLogout} busy={busy} calm={calm} />
      <m3e-nav-bar aria-label="Household pages" mode="compact">
        <NavItems tab={tab} onSelect={onSelect} />
      </m3e-nav-bar>
    </nav>
  );
});
