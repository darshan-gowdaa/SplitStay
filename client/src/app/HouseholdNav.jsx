import { memo } from "react";
import { Icon } from "../design-system/components/Button.jsx";

const TABS = [
  ["Home", "home"],
  ["Bills", "receipt_long"],
  ["Settle", "handshake"],
  ["Chores", "task_alt"],
  ["Flat", "group"],
];

function NavItems({ tab, onSelect }) {
  return TABS.map(([title, icon]) => (
    <m3e-nav-item
      key={title}
      aria-label={title}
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

export const HouseholdNav = memo(function HouseholdNav({ tab, onSelect }) {
  return (
    <nav aria-label="Household" className="household-nav">
      <m3e-nav-rail aria-label="Household pages">
        <NavItems tab={tab} onSelect={onSelect} />
      </m3e-nav-rail>
      <m3e-nav-bar aria-label="Household pages" mode="compact">
        <NavItems tab={tab} onSelect={onSelect} />
      </m3e-nav-bar>
    </nav>
  );
});
