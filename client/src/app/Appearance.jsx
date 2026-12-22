import { unlock, feedback } from "../lib/feedback.js";
import { useEffect, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  Action,
  Avatar,
  Button,
  Card,
  Field,
  M3eSelect,
  M3eSlider,
  StatusBadge,
} from "../design-system/components/Button.jsx";
import {
  colorSchemeFor,
  defaults,
  palettes,
  preferences,
  savePreferences,
  schemeVariants,
  springFor,
} from "../design-system/tokens/theme.js";

const SECTIONS = [
  ["all", "All"],
  ["look", "Look"],
  ["layout", "Layout"],
  ["motion", "Motion"],
  ["audio", "Audio"],
  ["privacy", "Privacy"],
];

/**
 * Reusable Orion Store-class Settings experience using pure M3E controls
 * (<m3e-tabs>, <m3e-dropdown>, <m3e-slider>, <m3e-switch>, <m3e-filter-chip>).
 * Rendered full-page inside the navbar's Settings tab or inside a dialog on auth pages.
 */
export function SettingsPanel({ theme, fullPage = false, onDone }) {
  const p = theme.prefs;
  const update = theme.update;
  const [tab, setTab] = useState("all");
  const [presetName, setPresetName] = useState("");
  const [bounceKey, setBounceKey] = useState(0);
  const [exported, setExported] = useState(false);
  const calm = useReducedMotion() || p.motion === "off";
  const scheme = ["oled", "dusk"].includes(p.mode) ? "dark" : p.mode;
  const activeSpring = springFor(p);

  function showGroup(id) {
    return tab === "all" || tab === id;
  }

  function saveCustomPalette() {
    const clean = presetName.trim().slice(0, 20);
    if (!clean || !/^#[0-9a-f]{6}$/i.test(p.color)) return;
    const existing = (p.savedPalettes || []).filter(
      (x) => x.name.toLowerCase() !== clean.toLowerCase(),
    );
    update({
      savedPalettes: [{ name: clean, color: p.color }, ...existing].slice(0, 12),
    });
    setPresetName("");
  }

  function exportSettings() {
    try {
      const blob = new Blob([JSON.stringify(p, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "splitstay-preferences.json";
      a.click();
      URL.revokeObjectURL(url);
      setExported(true);
      setTimeout(() => setExported(false), 2000);
    } catch {
      setExported(false);
    }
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
    <div className={fullPage ? "settings-page" : "settings"}>
      <div className="settings-tabs">
        <div className="choices" role="tablist" aria-label="Settings sections">
          {SECTIONS.map(([id, label]) => (
            <m3e-filter-chip
              key={id}
              role="tab"
              aria-selected={tab === id}
              selected={tab === id}
              onClick={() => setTab(id)}
            >
              {label}
            </m3e-filter-chip>
          ))}
        </div>
      </div>

      <motion.div
        key={bounceKey + p.mode + p.color + p.variant}
        initial={calm ? false : { scale: 0.96, y: 4 }}
        animate={{ scale: 1, y: 0 }}
        transition={activeSpring}
      >
        <Card className="preview">
          <div className="line">
            <span className="actions">
              <Avatar
                name="Ananya"
                size={36}
                animate={
                  calm || p.avatarMotion === "static"
                    ? false
                    : p.avatarMotion === "always"
                      ? "always"
                      : "hover"
                }
              />
              <small>Live preview</small>
            </span>
            <StatusBadge tone="pos" icon="check_circle">
              {p.mode.toUpperCase()}
            </StatusBadge>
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
      </motion.div>

      <div className={fullPage ? "settings-grid" : "settings-stack"}>
        {showGroup("look") && (
          <Card>
            <h2>Look & Colour</h2>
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
              <div className="inline-form">
                <Field>
                  Save seed preset
                  <input
                    maxLength="20"
                    placeholder="e.g. Indigo Night"
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                  />
                </Field>
                <Button
                  variant="tonal"
                  icon="bookmark_add"
                  disabled={!presetName.trim()}
                  onClick={saveCustomPalette}
                >
                  Save
                </Button>
              </div>
              {p.savedPalettes?.length > 0 && (
                <div className="choices">
                  {p.savedPalettes.map((saved) => (
                    <div className="actions" key={saved.name}>
                      <m3e-filter-chip
                        selected={p.color === saved.color}
                        onClick={() => update({ color: saved.color })}
                      >
                        {saved.name}
                      </m3e-filter-chip>
                      <Action
                        icon="close"
                        label={"Remove preset " + saved.name}
                        onClick={() =>
                          update({
                            savedPalettes: p.savedPalettes.filter(
                              (x) => x.name !== saved.name,
                            ),
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <M3eSelect
              label="Material colour style"
              value={p.variant}
              options={schemeVariants.map((v) => ({
                value: v,
                label: v.replace("-", " "),
              }))}
              onChange={(variant) => update({ variant })}
            />
            {choice("Contrast", "contrast", {
              standard: "Default",
              medium: "Medium",
              high: "High",
            })}
          </Card>
        )}

        {showGroup("layout") && (
          <Card>
            <h2>Layout & Type</h2>
            {choice("Density", "density", {
              comfortable: "Comfortable",
              compact: "Compact",
            })}
            {choice("Typeface", "font", {
              "Roboto Flex": "Roboto Flex",
              System: "System",
            })}
            <M3eSlider
              label="Text size"
              min={90}
              max={135}
              step={5}
              unit="%"
              value={p.scale}
              onChange={(scale) => update({ scale })}
            />
            <M3eSlider
              label="Card corner roundness"
              min={12}
              max={36}
              step={2}
              unit="px"
              value={p.radius ?? 28}
              onChange={(radius) => update({ radius })}
            />
            {choice("Blob avatar motion", "avatarMotion", {
              hover: "On hover",
              always: "Always alive",
              static: "Static",
            })}
            <m3e-divider />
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
          </Card>
        )}

        {showGroup("motion") && (
          <Card>
            <h2>Motion & Springs</h2>
            {choice("Motion mode", "motion", {
              expressive: "Expressive",
              standard: "Smooth",
              off: "Off",
            })}
            {choice("Spring feel (Orion physics)", "springPreset", {
              snappy: "Snappy",
              balanced: "Balanced",
              playful: "Playful",
            })}
            <Button
              variant="tonal"
              icon="animation"
              onClick={() => setBounceKey((k) => k + 1)}
            >
              Test spring bounce
            </Button>
          </Card>
        )}

        {showGroup("audio") && (
          <Card>
            <h2>Sound & Feedback</h2>
            <label className="line">
              Completion sounds (opt-in)
              <m3e-switch
                aria-label="Completion sounds"
                checked={Boolean(p.sound)}
                onChange={(e) => update({ sound: e.target.checked })}
              />
            </label>
            <M3eSlider
              label="Volume"
              min={0}
              max={100}
              step={10}
              unit="%"
              value={p.volume ?? 60}
              onChange={(volume) => update({ volume })}
            />
            <div className="choices">
              {[
                ["confirmed", "Settled", "volume_up"],
                ["save", "Saved", "check"],
                ["chore", "Chore", "task_alt"],
                ["delete", "Delete", "delete"],
              ].map(([kind, label, icon]) => (
                <Button
                  key={kind}
                  variant="outlined"
                  icon={icon}
                  onClick={() => {
                    unlock();
                    feedback(kind, true);
                  }}
                >
                  {label}
                </Button>
              ))}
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
              Plays only after server confirmation. Pending or rejected payments
              never play completion audio.
            </small>
          </Card>
        )}

        {showGroup("privacy") && (
          <Card>
            <h2>Privacy & Data</h2>
            <label className="line">
              Hide amounts (discreet mode)
              <m3e-switch
                aria-label="Hide amounts"
                checked={Boolean(p.hideAmounts)}
                onChange={(e) => update({ hideAmounts: e.target.checked })}
              />
            </label>
            <div className="choices">
              <Button
                variant="outlined"
                icon={exported ? "check" : "download"}
                onClick={exportSettings}
              >
                {exported ? "Exported JSON" : "Export preferences"}
              </Button>
              <Button variant="text" onClick={() => update(defaults)}>
                Reset defaults
              </Button>
            </div>
            <small>
              Theme mode is saved locally and in a first-party cookie
              (splitstay_mode) so every page loads without flashing.
            </small>
          </Card>
        )}
      </div>

      {!fullPage && onDone && (
        <div className="line">
          <Button variant="text" onClick={() => update(defaults)}>
            Reset
          </Button>
          <Button onClick={onDone}>Done</Button>
        </div>
      )}
    </div>
  );
}

export function Appearance({ children }) {
  const [p, set] = useState(preferences);
  const [open, show] = useState(false);
  const calm = useReducedMotion() || p.motion === "off";
  const scheme = ["oled", "dusk"].includes(p.mode) ? "dark" : p.mode;
  const activeSpring = springFor(p);

  useEffect(() => {
    document.documentElement.dataset.mode = p.mode;
    document.documentElement.style.colorScheme = colorSchemeFor(p.mode);
  }, [p.mode]);

  function update(changes) {
    set((prev) => {
      const next = { ...prev, ...changes };
      savePreferences(next);
      return next;
    });
  }

  const theme = { open: () => show(true), prefs: p, update };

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
        "--round": (p.radius ?? 28) + "px",
        fontSize: p.scale + "%",
      }}
    >
      <MotionConfig
        reducedMotion={calm ? "always" : "user"}
        transition={activeSpring}
      >
        {children(theme)}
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
            <SettingsPanel theme={theme} onDone={() => show(false)} />
          </m3e-dialog>
        )}
      </MotionConfig>
    </m3e-theme>
  );
}
