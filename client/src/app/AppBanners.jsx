import { onlineManager } from "@tanstack/react-query";
import { Button, CalloutBanner } from "../design-system/components/Button.jsx";

export function AppBanners({ online, error, mutation, client, calm }) {
  return (
    <>
      {!online && (
        <div role="alert" className="banner-wrap">
          <CalloutBanner
            variant="tertiary"
            icon="wifi_off"
            label="Offline"
            action={
              <Button
                variant="outlined"
                onClick={() => {
                  if (navigator.onLine) {
                    onlineManager.setOnline(true);
                    client.invalidateQueries();
                  }
                }}
              >
                Retry
              </Button>
            }
          >
            Reconnect before saving changes
          </CalloutBanner>
        </div>
      )}
      {error && (
        <div role="alert" className="banner-wrap">
          <CalloutBanner
            variant="error"
            icon="error"
            label="Action needed"
            action={
              <div className="action-row">
                {mutation.error && <Button variant="text" onClick={() => mutation.reset()}>Dismiss</Button>}
                <Button variant="tonal" onClick={() => { mutation.reset(); client.invalidateQueries(); }}>
                  Refresh
                </Button>
              </div>
            }
          >
            {error.message}
          </CalloutBanner>
        </div>
      )}
      {mutation.isPending && (
        <div className="workspace-save-progress" role="progressbar" aria-label="Saving">
          {calm
            ? <span className="workspace-save-static" />
            : <m3e-linear-progress-indicator variant="wavy" mode="indeterminate" aria-hidden="true" />}
        </div>
      )}
    </>
  );
}
