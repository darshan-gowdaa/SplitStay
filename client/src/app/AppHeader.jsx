import { memo, useId } from "react";
import Link from "next/link";
import { Action, Avatar, Icon } from "../design-system/components/Button.jsx";

export const AppHeader = memo(function AppHeader({
  userName,
  flatName,
  householdId,
  hasHousehold,
  showRailAccount,
  isOnboarding,
  isSettings,
  busy,
  onOpenSettings,
  onOpenAppearance,
  onLogout,
}) {
  const showHouseholdSettings = Boolean(userName && flatName && householdId);
  const showAppearance = !hasHousehold && !isOnboarding;
  const avatarId = useId();
  return (
    <header>
      <Link href={userName && !isOnboarding ? "/households" : "/"}>
        <Icon name="cottage" />
        SplitStay
      </Link>
      <div className="actions">
        {userName && !isOnboarding && (
          <Link className="switcher" href="/households">
            <Icon name="apartment" />
            <span>{flatName || userName}</span>
            <Icon name="expand_more" />
          </Link>
        )}
        {showAppearance && (
          <Action
            label="Appearance settings"
            icon="settings"
            onClick={onOpenAppearance}
          />
        )}
        {userName && (
          <div className={showRailAccount ? "header-account mobile-only" : "header-account"}>
            {showHouseholdSettings && (
              <m3e-icon-button
                aria-label="Household settings"
                aria-current={isSettings ? "page" : undefined}
                onClick={onOpenSettings}
              >
                <Icon name="settings" />
              </m3e-icon-button>
            )}
            {householdId ? (
              <>
                <Link
                  id={avatarId}
                  className="avatar-link"
                  href={"/households/" + householdId + "/profile"}
                  aria-label="Open profile"
                >
                  <Avatar name={userName} size={36} />
                </Link>
                <m3e-tooltip for={avatarId} position="below">{userName}</m3e-tooltip>
              </>
            ) : (
              <Avatar name={userName} size={36} title={userName} />
            )}
            <Action
              label="Log out"
              icon="logout"
              disabled={busy}
              onClick={onLogout}
            />
          </div>
        )}
      </div>
    </header>
  );
});
