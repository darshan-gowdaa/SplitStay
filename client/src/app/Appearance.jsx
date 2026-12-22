import { unlock, feedback } from "../lib/feedback.js";
import { useState } from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import {
  Button,
  Action,
  Card,
  Field,
} from "../design-system/components/Button.jsx";
import {
  defaults,
  palettes,
  preferences,
  spring,
} from "../design-system/tokens/theme.js";
export function Appearance({ children }) {
  const [p, set] = useState(preferences);
  const [open, show] = useState(false);
  const calm = useReducedMotion() || p.motion === "off";
  const scheme = ["oled", "dusk"].includes(p.mode) ? "dark" : p.mode;
  function update(changes) {
    const next = { ...p, ...changes };
    set(next);
    localStorage.setItem("appearance", JSON.stringify(next));
  }
  function choice(label, key, options) {
    return (
      <div>
        <h3>{label}</h3>
        <div className="choices">
          {Object.entries(options).map(([id, name]) => (
            <Button
              key={id}
              aria-pressed={p[key] === id}
              variant={p[key] === id ? "filled" : "tonal"}
              onClick={() => update({ [key]: id })}
            >
              {name}
            </Button>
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
        {children(() => show(true))}
        {open && (
          <aside aria-label="Settings">
            <m3e-dialog
              open
              dismissible
              onclosed={() => show(false)}
              aria-label="Appearance settings"
            >
              <div slot="header" className="line">
                <h2>Appearance</h2>
              </div>
              <div className="settings">
                <Card className="preview">
                  <small>Balance preview</small>
                  <strong>₹2,480.00</strong>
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
                <h3>Colour palette</h3>
                <div className="choices">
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
                <Field>
                  Material colour style
                  <select
                    value={p.variant}
                    onChange={(e) => update({ variant: e.target.value })}
                  >
                    {[
                      "tonal-spot",
                      "vibrant",
                      "expressive",
                      "neutral",
                      "monochrome",
                      "fidelity",
                      "content",
                      "rainbow",
                      "fruit-salad",
                    ].map((v) => (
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
                <label>
                  Text size · {p.scale}%
                  <input
                    type="range"
                    min="90"
                    max="135"
                    step="5"
                    value={p.scale}
                    onChange={(e) => update({ scale: Number(e.target.value) })}
                  />
                </label>
                <h3>Feedback</h3>
                <label className="line">
                  Completion sound
                  <m3e-switch
                    aria-label="Completion sound"
                    checked={!!p.sound}
                    onChange={(e) => update({ sound: e.target.checked })}
                  />
                </label>
                <Button
                  variant="tonal"
                  icon="volume_up"
                  onClick={() => {
                    unlock();
                    feedback(true);
                  }}
                >
                  Preview sound
                </Button>
                {"vibrate" in navigator && (
                  <label className="line">
                    Haptic feedback
                    <m3e-switch
                      aria-label="Haptic feedback"
                      checked={!!p.haptics}
                      onChange={(e) => update({ haptics: e.target.checked })}
                    />
                  </label>
                )}
                <small>
                  Plays after saved actions. No sound for pending or rejected
                  payments.
                </small>
              </div>
              <div slot="actions" className="line">
                <Button variant="text" onClick={() => update(defaults)}>
                  Reset
                </Button>
                <Button onClick={() => show(false)}>Done</Button>
              </div>
            </m3e-dialog>
          </aside>
        )}
      </MotionConfig>
    </m3e-theme>
  );
}
