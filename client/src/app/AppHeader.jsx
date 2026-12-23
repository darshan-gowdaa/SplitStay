import { memo } from "react";
import Link from "next/link";
import { Action, Avatar, Icon } from "../design-system/components/Button.jsx";

export const AppHeader = memo(function AppHeader({
  userName,
  flatName,
  householdId,
  hasHousehold,
  isSettings,
  busy,
  onOpenSettings,
  onOpenAppearance,
  onLogout,
}) {
  const showHouseholdSettings = Boolean(userName && flatName && householdId);
  const showAppearance = !hasHousehold;
  return (
    <header>
      <Link href={userName ? "/households" : "/"}>
        <Icon name="cottage" />
        SplitStay
      </Link>
      <div className="actions">
        {userName && (
          <Link className="switcher" href="/households">
            <Icon name="apartment" />
            {flatName || userName}
            <Icon name="expand_more" />
          </Link>
        )}
        {showHouseholdSettings && (
          <m3e-icon-button
            href={`/households/${householdId}/settings`}
            aria-label="Household settings"
            aria-current={isSettings ? "page" : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
                return;
              }
              event.preventDefault();
              onOpenSettings();
            }}
          >
            <Icon name="tune" />
          </m3e-icon-button>
        )}
        {showAppearance && (
          <Action
            label="Appearance settings"
            icon="settings"
            onClick={onOpenAppearance}
          />
        )}
        {userName && (
          <>
            {householdId ? (
              <Link
                className="avatar-link"
                href={"/households/" + householdId + "/profile"}
                aria-label="Open profile"
                title="Profile & received proofs"
              >
                <Avatar name={userName} size={36} />
              </Link>
            ) : (
              <Avatar name={userName} size={36} />
            )}
            <Action
              label="Log out"
              icon="logout"
              disabled={busy}
              onClick={onLogout}
            />
          </>
        )}
      </div>
    </header>
  );
});
