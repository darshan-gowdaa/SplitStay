import { unlock, feedback } from "../lib/feedback.js";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  Action,
  Avatar,
  Button,
  Card,
  Field,
  Icon,
  M3eConnectedChoices,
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

function SettingRow({ icon, title, description, trailing, children }) {
  return (
    <m3e-list-item className="settings-row">
      {icon && <Icon slot="leading" name={icon} />}
      <span className="settings-row-title">{title}</span>
      {(description || children) && (
        <div slot="supporting-text" className="settings-row-body">
          {description && (
            <span className="settings-row-desc">{description}</span>
          )}
          {children && <div className="settings-row-control">{children}</div>}
        </div>
      )}
      {trailing}
    </m3e-list-item>
  );
}

function SettingSection({ icon, title, subtitle, children }) {
  return (
    <section className="settings-section" aria-label={title}>
      <div className="settings-section-head">
        <Icon name={icon} />
        <div>
          <h2>{title}</h2>
          {subtitle && <p className="settings-section-sub">{subtitle}</p>}
        </div>
      </div>
      <m3e-list variant="segmented" className="seg-list settings-list">
        {children}
      </m3e-list>
    </section>
  );
}

/**
 * Orion Store-class Settings experience using pure M3E controls
 * (<m3e-tabs>, <m3e-list variant="segmented">, <m3e-dropdown>, <m3e-slider>,
 * <m3e-switch>, <m3e-button-group variant="connected">).
 * Rendered full-page inside the navbar's Settings tab or inside a dialog on auth pages.
 */
export function SettingsPanel({
  theme,
  fullPage = false,
  onDone,
  profileHref,
}) {
  const p = theme.prefs;
  const update = theme.update;
  const params = useParams();
  const resolvedProfileHref =
    profileHref ||
    (fullPage && params?.householdId
      ? "/households/" + params.householdId + "/profile"
      : null);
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

  function choiceRow(icon, label, description, key, options) {
    return (
      <SettingRow icon={icon} title={label} description={description}>
        <M3eConnectedChoices
          label={label}
          value={p[key]}
          options={options}
          onChange={(val) => update({ [key]: val })}
        />
      </SettingRow>
    );
  }

  return (
    <div className={fullPage ? "settings-page" : "settings"}>
      {fullPage && resolvedProfileHref && (
        <Link href={resolvedProfileHref} className="settings-profile-link">
          <m3e-list variant="segmented" className="seg-list settings-list">
            <m3e-list-item className="settings-row">
              <Icon slot="leading" name="account_circle" />
              <span className="settings-row-title">Profile</span>
              <span slot="supporting-text" className="settings-row-desc">
                Default UPI ID, QR code & received payment screenshots
              </span>
              <Icon slot="trailing" name="chevron_right" />
            </m3e-list-item>
          </m3e-list>
        </Link>
      )}

      <div className="settings-tabs">
        <m3e-tabs variant="primary" aria-label="Settings sections">
          {SECTIONS.map(([id, label]) => (
            <m3e-tab
              key={id}
              selected={tab === id}
              onClick={() => setTab(id)}
            >
              {label}
            </m3e-tab>
          ))}
        </m3e-tabs>
      </div>

      <motion.div
        key={bounceKey + p.mode + p.color + p.variant}
        initial={calm ? false : { scale: 0.96, y: 4 }}
        animate={{ scale: 1, y: 0 }}
        transition={activeSpring}
      >
        <Card className="preview settings-preview">
          <div className="line settings-preview-head">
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
              <span className="settings-preview-meta">
                <small>Live preview</small>
                <span className="settings-preview-sub">
                  {p.variant.replace("-", " ")} · {p.springPreset || "balanced"}
                </span>
              </span>
            </span>
            <StatusBadge tone="pos" icon="check_circle">
              {p.mode.toUpperCase()}
            </StatusBadge>
          </div>
          <div className="settings-preview-figure">
            <strong className="num">
              {p.hideAmounts ? "••••" : "₹2,480.00"}
            </strong>
            <m3e-linear-progress-indicator
              aria-label="Progress preview"
              variant="wavy"
              value={68}
            />
          </div>
        </Card>
      </motion.div>

      <div className={fullPage ? "settings-grid" : "settings-stack"}>
        {showGroup("look") && (
          <SettingSection
            icon="palette"
            title="Look & Colour"
            subtitle="Theme mode, dynamic seed, and contrast"
          >
            {choiceRow(
              "dark_mode",
              "Theme",
              "Surface mood across every route",
              "mode",
              {
                auto: "System",
                light: "Light",
                dark: "Dark",
                dusk: "Dusk",
                oled: "OLED",
              },
            )}
            <SettingRow
              icon="colorize"
              title="Colour palette"
              description="Pick a preset seed or save your own"
              trailing={
                <input
                  slot="trailing"
                  className="settings-color-input"
                  type="color"
                  aria-label="Custom seed"
                  value={p.color}
                  onChange={(e) => update({ color: e.target.value })}
                />
              }
            >
              <div className="settings-palette-block">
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
                <div className="inline-form settings-preset-form">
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
            </SettingRow>
            <SettingRow
              icon="style"
              title="Material colour style"
              description="Token chroma strategy for M3E surfaces"
            >
              <M3eSelect
                label="Material colour style"
                value={p.variant}
                options={schemeVariants.map((v) => ({
                  value: v,
                  label: v.replace("-", " "),
                }))}
                onChange={(variant) => update({ variant })}
              />
            </SettingRow>
            {choiceRow(
              "contrast",
              "Contrast",
              "Text and outline separation",
              "contrast",
              {
                standard: "Default",
                medium: "Medium",
                high: "High",
              },
            )}
          </SettingSection>
        )}

        {showGroup("layout") && (
          <SettingSection
            icon="dashboard_customize"
            title="Layout & Type"
            subtitle="Spacing, typography, shape, and home widgets"
          >
            {choiceRow(
              "density_medium",
              "Density",
              "Spacing around rows and controls",
              "density",
              {
                comfortable: "Comfortable",
                compact: "Compact",
              },
            )}
            {choiceRow(
              "font_download",
              "Typeface",
              "Font family across labels and figures",
              "font",
              {
                "Roboto Flex": "Roboto Flex",
                System: "System",
              },
            )}
            <SettingRow
              icon="format_size"
              title="Text size"
              description="Global typography scale"
            >
              <M3eSlider
                label="Text size"
                min={90}
                max={135}
                step={5}
                unit="%"
                value={p.scale}
                onChange={(scale) => update({ scale })}
              />
            </SettingRow>
            <SettingRow
              icon="rounded_corner"
              title="Card corner roundness"
              description="Container radius for cards and sheets"
            >
              <M3eSlider
                label="Card corner roundness"
                min={12}
                max={36}
                step={2}
                unit="px"
                value={p.radius ?? 28}
                onChange={(radius) => update({ radius })}
              />
            </SettingRow>
            {choiceRow(
              "sentiment_satisfied",
              "Blob avatar motion",
              "How jelly avatars animate",
              "avatarMotion",
              {
                hover: "On hover",
                always: "Always alive",
                static: "Static",
              },
            )}
            {[
              ["bar_chart", "showSpending", "Monthly spending chart", "Show trends card on Home"],
              ["task_alt", "showChores", "My chores", "Show assigned chores on Home"],
              ["history", "showActivity", "Recent activity", "Show recent updates on Home"],
            ].map(([icon, key, label, desc]) => (
              <SettingRow
                key={key}
                icon={icon}
                title={label}
                description={desc}
                trailing={
                  <m3e-switch
                    slot="trailing"
                    aria-label={label}
                    checked={Boolean(p[key])}
                    onChange={(e) => update({ [key]: e.target.checked })}
                  />
                }
              />
            ))}
          </SettingSection>
        )}

        {showGroup("motion") && (
          <SettingSection
            icon="animation"
            title="Motion & Springs"
            subtitle="Physics feel and transition intensity"
          >
            {choiceRow(
              "motion_photos_on",
              "Motion mode",
              "Follows OS reduced-motion automatically",
              "motion",
              {
                expressive: "Expressive",
                standard: "Smooth",
                off: "Off",
              },
            )}
            {choiceRow(
              "speed",
              "Spring feel",
              "Orion physics tuning for entrances",
              "springPreset",
              {
                snappy: "Snappy",
                balanced: "Balanced",
                playful: "Playful",
              },
            )}
            <SettingRow
              icon="play_circle"
              title="Preview spring"
              description="Bounce the live preview card above"
              trailing={
                <Button
                  slot="trailing"
                  variant="tonal"
                  icon="animation"
                  onClick={() => setBounceKey((k) => k + 1)}
                >
                  Test spring bounce
                </Button>
              }
            />
          </SettingSection>
        )}

        {showGroup("audio") && (
          <SettingSection
            icon="volume_up"
            title="Sound & Feedback"
            subtitle="Confirmation-only audio and tactile cues"
          >
            <SettingRow
              icon="notifications_active"
              title="Completion sounds (opt-in)"
              description="Plays only after server confirmation"
              trailing={
                <m3e-switch
                  slot="trailing"
                  aria-label="Completion sounds"
                  checked={Boolean(p.sound)}
                  onChange={(e) => update({ sound: e.target.checked })}
                />
              }
            />
            <SettingRow
              icon="graphic_eq"
              title="Volume"
              description="Output level for feedback tones"
            >
              <M3eSlider
                label="Volume"
                min={0}
                max={100}
                step={10}
                unit="%"
                value={p.volume ?? 60}
                onChange={(volume) => update({ volume })}
              />
            </SettingRow>
            <SettingRow
              icon="music_note"
              title="Preview tones"
              description="Pending or rejected payments stay silent"
            >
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
            </SettingRow>
            {typeof navigator !== "undefined" && "vibrate" in navigator && (
              <SettingRow
                icon="vibration"
                title="Haptic feedback"
                description="Subtle vibration on supported devices"
                trailing={
                  <m3e-switch
                    slot="trailing"
                    aria-label="Haptic feedback"
                    checked={Boolean(p.haptics)}
                    onChange={(e) => update({ haptics: e.target.checked })}
                  />
                }
              />
            )}
          </SettingSection>
        )}

        {showGroup("privacy") && (
          <SettingSection
            icon="shield"
            title="Privacy & Data"
            subtitle="Visibility defaults and local preference backup"
          >
            <SettingRow
              icon="visibility_off"
              title="Hide amounts (discreet mode)"
              description="Masks rupee balances across screens"
              trailing={
                <m3e-switch
                  slot="trailing"
                  aria-label="Hide amounts"
                  checked={Boolean(p.hideAmounts)}
                  onChange={(e) => update({ hideAmounts: e.target.checked })}
                />
              }
            />
            <SettingRow
              icon="download"
              title="Preferences backup"
              description="Theme mode uses first-party cookie splitstay_mode to prevent flashing"
            >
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
            </SettingRow>
          </SettingSection>
        )}
      </div>

      {!fullPage && onDone && (
        <div className="line settings-dialog-actions">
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
