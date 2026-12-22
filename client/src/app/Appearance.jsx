import { unlock, feedback } from "../lib/feedback.js";
import { useState } from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import {
  Button,
  Card,
  Field,
  Icon,
} from "../design-system/components/Button.jsx";
import {
  defaults,
  palettes,
  preferences,
  savePreferences,
  schemeVariants,
  spring,
} from "../design-system/tokens/theme.js";
export function Appearance({ children }) {
  const [p, set] = useState(preferences);
  const [open, show] = useState(false);
  const calm = useReducedMotion() || p.motion === "off";
  const scheme = ["oled", "dusk"].includes(p.mode) ? "dark" : p.mode;
  function update(changes) {
    set((prev) => {
      const next = { ...prev, ...changes };
      savePreferences(next);
      return next;
    });
  }
  function choice(label, key, options) {
    return (
      <div className="setting-group">
        <h3>{label}</h3>
        <div className="choices">
          {Object.entries(options).map(([id, name]) => (
            <m3e-filter-chip
              key={id}
              selected={p[key] === id}
              aria-pressed={p[key] === id}
              onClick={() => update({ [key]: id })}
            >
              {name}
            </m3e-filter-chip>
          ))}
        </div>
      </div>
    );
  }
  return (
    <m3e-theme
      color={p.color}
      scheme={scheme}
      variant={p.variant}
      contrast={p.contrast}
      motion={p.motion === "standard" ? "standard" : "expressive"}
      density={p.density === "compact" ? -1 : 0}
      data-mode={p.mode}
      data-density={p.density}
      data-motion={calm ? "off" : p.motion}
      style={{
        "--font":
          p.font === "System"
            ? "system-ui"
            : '"Roboto Flex Variable",sans-serif',
        fontSize: p.scale + "%",
      }}
    >
      <MotionConfig
        reducedMotion={calm ? "always" : "user"}
        transition={
          p.motion === "standard" ? { ...spring, damping: 40 } : spring
        }
      >
        {children({ open: () => show(true), prefs: p, update })}
        {open && (
          <m3e-dialog
            open
            dismissible
            close-label="Close appearance settings"
            onclosed={() => show(false)}
            aria-label="Appearance settings"
          >
            <div slot="header" className="line">
              <h2>Appearance</h2>
            </div>
            <div className="settings">
              <Card className="preview">
                <div className="line">
                  <small>Balance preview</small>
                  <Icon name={p.hideAmounts ? "visibility_off" : "visibility"} />
                </div>
                <strong className="num">
                  {p.hideAmounts ? "••••" : "₹2,480.00"}
                </strong>
                <m3e-linear-progress-indicator
                  aria-label="Progress preview"
                  variant="wavy"
                  value={68}
                />
              </Card>
              {choice("Theme", "mode", {
                auto: "System",
                light: "Light",
                dark: "Dark",
                dusk: "Dusk",
                oled: "OLED",
              })}
              <div className="setting-group">
                <h3>Colour palette</h3>
                <div className="swatches">
                  {Object.entries(palettes).map(([label, color]) => (
                    <m3e-icon-button
                      key={label}
                      title={label}
                      aria-label={label}
                      aria-pressed={p.color === color}
                      onClick={() => update({ color })}
                    >
                      <m3e-theme-icon
                        aria-hidden="true"
                        color={color}
                        scheme={scheme}
                      />
                    </m3e-icon-button>
                  ))}
                </div>
                <label className="line">
                  Custom seed
                  <input
                    type="color"
                    value={p.color}
                    onChange={(e) => update({ color: e.target.value })}
                  />
                </label>
              </div>
              <Field>
                Material colour style
                <select
                  value={p.variant}
                  onChange={(e) => update({ variant: e.target.value })}
                >
                  {schemeVariants.map((v) => (
                    <option key={v} value={v}>
                      {v.replace("-", " ")}
                    </option>
                  ))}
                </select>
              </Field>
              {choice("Contrast", "contrast", {
                standard: "Default",
                medium: "Medium",
                high: "High",
              })}
              {choice("Motion", "motion", {
                expressive: "Expressive",
                standard: "Smooth",
                off: "Off",
              })}
              {choice("Layout", "density", {
                comfortable: "Comfortable",
                compact: "Compact",
              })}
              {choice("Typeface", "font", {
                "Roboto Flex": "Roboto Flex",
                System: "System",
              })}
              <label className="slider-row">
                <div className="line">
                  <span>Text size</span>
                  <span className="num">{p.scale}%</span>
                </div>
                <input
                  type="range"
                  min="90"
                  max="135"
                  step="5"
                  aria-valuetext={p.scale + " percent"}
                  value={p.scale}
                  onChange={(e) => update({ scale: Number(e.target.value) })}
                />
              </label>
              <div className="setting-group">
                <h3>Home sections</h3>
                {[
                  ["showSpending", "Monthly spending chart"],
                  ["showChores", "My chores"],
                  ["showActivity", "Recent activity"],
                ].map(([key, label]) => (
                  <label className="line" key={key}>
                    {label}
                    <m3e-switch
                      aria-label={label}
                      checked={Boolean(p[key])}
                      onChange={(e) => update({ [key]: e.target.checked })}
                    />
                  </label>
                ))}
              </div>
              <div className="setting-group">
                <h3>Privacy</h3>
                <label className="line">
                  Hide amounts (discreet mode)
                  <m3e-switch
                    aria-label="Hide amounts"
                    checked={Boolean(p.hideAmounts)}
                    onChange={(e) => update({ hideAmounts: e.target.checked })}
                  />
                </label>
              </div>
              <div className="setting-group">
                <h3>Sound & feedback</h3>
                <label className="line">
                  Completion sounds (opt-in)
                  <m3e-switch
                    aria-label="Completion sounds"
                    checked={Boolean(p.sound)}
                    onChange={(e) => update({ sound: e.target.checked })}
                  />
                </label>
                <label className="slider-row">
                  <div className="line">
                    <span>Volume</span>
                    <span className="num">{p.volume ?? 60}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    aria-valuetext={(p.volume ?? 60) + " percent"}
                    value={p.volume ?? 60}
                    onChange={(e) =>
                      update({ volume: Number(e.target.value) })
                    }
                  />
                </label>
                <div className="choices">
                  <Button
                    variant="tonal"
                    icon="volume_up"
                    onClick={() => {
                      unlock();
                      feedback("confirmed", true);
                    }}
                  >
                    Preview settled
                  </Button>
                  <Button
                    variant="outlined"
                    icon="task_alt"
                    onClick={() => {
                      unlock();
                      feedback("chore", true);
                    }}
                  >
                    Preview chore
                  </Button>
                </div>
                {typeof navigator !== "undefined" && "vibrate" in navigator && (
                  <label className="line">
                    Haptic feedback
                    <m3e-switch
                      aria-label="Haptic feedback"
                      checked={Boolean(p.haptics)}
                      onChange={(e) => update({ haptics: e.target.checked })}
                    />
                  </label>
                )}
                <small>
                  Plays only after server confirmation. Pending or rejected
                  payments never play completion audio.
                </small>
              </div>
            </div>
            <div slot="actions" className="line">
              <Button variant="text" onClick={() => update(defaults)}>
                Reset
              </Button>
              <Button onClick={() => show(false)}>Done</Button>
            </div>
          </m3e-dialog>
        )}
      </MotionConfig>
    </m3e-theme>
  );
}
