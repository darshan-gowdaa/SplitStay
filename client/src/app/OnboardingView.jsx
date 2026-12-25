import "../design-system/components/workspace-m3e.js";
import { Button, Card } from "../design-system/components/Button.jsx";
import { M3eConnectedChoices, M3eSelect } from "../design-system/components/Controls.jsx";
import { FONT_FAMILIES, palettes, schemeVariants } from "../design-system/tokens/theme.js";
import { SettingsPreview } from "./SettingsOverview.jsx";

export function OnboardingView({ theme, busy, onContinue }) {
  const { prefs, update, calm } = theme;
  const scheme = ["oled", "dusk"].includes(prefs.mode) ? "dark" : prefs.mode;
  return (
    <div className="onboarding">
      <div className="onboarding-heading">
        <h1>Make SplitStay yours</h1>
        <p>Start with Light &amp; Rainbow, or pick your own theme and preferences. You can change them in Settings later.</p>
      </div>
      <div className="onboarding-layout">
        <Card className="work-card">
          <div className="onboarding-options">
            <div>
              <h2>Theme</h2>
              <M3eConnectedChoices label="Theme" value={prefs.mode} options={{ auto: "System", light: "Light", dark: "Dark", dusk: "Dusk", oled: "OLED" }} onChange={(mode) => update({ mode })} />
            </div>
            <div>
              <h2>Colour palette</h2>
              <div className="swatches">
                {Object.entries(palettes).map(([label, color]) => (
                  <m3e-icon-button
                    key={label}
                    title={label}
                    aria-label={label}
                    aria-pressed={prefs.color === color}
                    onClick={() => update({ color })}
                  >
                    <m3e-theme-icon
                      aria-hidden="true"
                      color={color}
                      scheme={scheme}
                      variant={prefs.variant}
                    />
                  </m3e-icon-button>
                ))}
              </div>
            </div>
            <div>
              <h2>Material colour style</h2>
              <M3eSelect
                label="Material colour style"
                value={prefs.variant}
                options={schemeVariants.map((v) => ({ value: v, label: v.replace("-", " ") }))}
                onChange={(variant) => update({ variant })}
              />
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
