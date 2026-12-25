import { Button, Card, M3eConnectedChoices } from "../design-system/components/Button.jsx";
import { FONT_FAMILIES } from "../design-system/tokens/theme.js";
import { SettingsPreview } from "./SettingsOverview.jsx";

export function OnboardingView({ theme, busy, onContinue }) {
  const { prefs, update, calm } = theme;
  return (
    <div className="onboarding">
      <div className="onboarding-heading">
        <h1>Make SplitStay yours</h1>
        <p>Choose your preferences. You can change them in Settings later.</p>
      </div>
      <div className="onboarding-layout">
        <Card className="work-card">
          <div className="onboarding-options">
            <div>
              <h2>Theme</h2>
              <M3eConnectedChoices label="Theme" value={prefs.mode} options={{ auto: "System", light: "Light", dark: "Dark", dusk: "Dusk", oled: "OLED" }} onChange={(mode) => update({ mode })} />
            </div>
            <div>
              <h2>Typeface</h2>
              <M3eConnectedChoices label="Typeface" value={prefs.font} options={Object.keys(FONT_FAMILIES).map((font) => [font, font])} onChange={(font) => update({ font })} />
            </div>
            <div>
              <h2>Motion</h2>
              <M3eConnectedChoices label="Motion" value={prefs.motion} options={{ expressive: "Expressive", standard: "Smooth", off: "Off" }} onChange={(motion) => update({ motion })} />
            </div>
          </div>
          <Button icon="arrow_forward" disabled={busy} onClick={onContinue}>Continue to households</Button>
        </Card>
        <SettingsPreview prefs={prefs} calm={calm} bounceKey={0} />
      </div>
    </div>
  );
}
