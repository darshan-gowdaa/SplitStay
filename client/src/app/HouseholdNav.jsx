import { memo } from "react";
import { Icon } from "../design-system/components/Button.jsx";

const TABS = [
  ["Home", "home"],
  ["Bills", "receipt_long"],
  ["Settle", "handshake"],
  ["Chores", "task_alt"],
  ["Flat", "group"],
];

function NavItems({ tab, path, sections, onSelect }) {
  return TABS.map(([title, icon]) => (
    <m3e-nav-item
      key={title}
      aria-label={title}
      href={"/" + path + sections[title]}
      selected={title === tab}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
        event.preventDefault();
        onSelect(title);
      }}
    >
      <Icon slot="icon" name={icon} />
      <Icon slot="selected-icon" name={icon} filled />
      {title}
    </m3e-nav-item>
  ));
}

export const HouseholdNav = memo(function HouseholdNav({
  tab,
  path,
  sections,
  onSelect,
}) {
  return (
    <nav aria-label="Household" className="household-nav">
      <m3e-nav-rail aria-label="Household pages">
        <NavItems tab={tab} path={path} sections={sections} onSelect={onSelect} />
      </m3e-nav-rail>
      <m3e-nav-bar aria-label="Household pages" mode="compact">
        <NavItems tab={tab} path={path} sections={sections} onSelect={onSelect} />
      </m3e-nav-bar>
    </nav>
  );
});
