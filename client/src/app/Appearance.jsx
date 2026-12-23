import { unlock, feedback } from "../lib/feedback.js";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FeedbackProvider, useFeedback } from "../design-system/components/Feedback.jsx";
import { useParams } from "next/navigation";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  Action,
  Avatar,
  AvatarMotion,
  Button,
  Card,
  Field,
  Icon,
  M3eConnectedChoices,
  M3eSelect,
  M3eSlider,
} from "../design-system/components/Button.jsx";
import {
  VALID_MODES,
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

const MODE_LABELS = {
  auto: "Auto",
  light: "Light",
  dark: "Dark",
  dusk: "Dusk",
  oled: "OLED",
};

const VALID_CONTRASTS = ["standard", "medium", "high"];
const VALID_MOTIONS = ["expressive", "standard", "off"];
const VALID_SPRINGS = ["snappy", "balanced", "playful"];
const VALID_DENSITIES = ["comfortable", "compact"];
const VALID_FONTS = ["Roboto Flex", "System"];
const VALID_AVATAR_MOTIONS = ["hover", "always", "static"];

const SECTION_RESET_KEYS = {
  look: ["mode", "color", "variant", "contrast", "savedPalettes"],
  layout: [
    "density",
    "font",
    "scale",
    "radius",
    "avatarMotion",
    "showSpending",
    "showChores",
    "showActivity",
    "sectionOrder",
  ],
  motion: ["motion", "springPreset"],
  audio: ["sound", "volume", "haptics"],
  privacy: ["hideAmounts"],
};

function sanitizeImportedPrefs(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Expected a JSON object of preferences");
  }
  const next = {};
  if (
    Array.isArray(raw.sectionOrder) &&
    raw.sectionOrder.length === defaults.sectionOrder.length &&
    defaults.sectionOrder.every((key) => raw.sectionOrder.includes(key))
  )
    next.sectionOrder = raw.sectionOrder;
  if (VALID_MODES.includes(raw.mode)) next.mode = raw.mode;
  if (typeof raw.color === "string" && /^#[0-9a-f]{6}$/i.test(raw.color)) {
    next.color = raw.color.toLowerCase();
  }
  if (schemeVariants.includes(raw.variant)) next.variant = raw.variant;
  if (VALID_CONTRASTS.includes(raw.contrast)) next.contrast = raw.contrast;
  if (VALID_MOTIONS.includes(raw.motion)) next.motion = raw.motion;
  if (VALID_SPRINGS.includes(raw.springPreset)) {
    next.springPreset = raw.springPreset;
  }
  if (VALID_DENSITIES.includes(raw.density)) next.density = raw.density;
  if (VALID_FONTS.includes(raw.font)) next.font = raw.font;
  if (VALID_AVATAR_MOTIONS.includes(raw.avatarMotion)) {
    next.avatarMotion = raw.avatarMotion;
  }
  if (Number.isFinite(raw.scale)) {
    next.scale = Math.min(135, Math.max(90, Math.round(raw.scale / 5) * 5));
  }
  if (Number.isFinite(raw.radius)) {
    next.radius = Math.min(36, Math.max(12, Math.round(raw.radius / 2) * 2));
  }
  if (Number.isFinite(raw.volume)) {
    next.volume = Math.min(100, Math.max(0, Math.round(raw.volume / 10) * 10));
  }
  for (const key of [
    "sound",
    "haptics",
    "hideAmounts",
    "showSpending",
    "showChores",
    "showActivity",
  ]) {
    if (typeof raw[key] === "boolean") next[key] = raw[key];
  }
  if (Array.isArray(raw.savedPalettes)) {
    next.savedPalettes = raw.savedPalettes
      .filter(
        (item) =>
          item &&
          typeof item.name === "string" &&
          item.name.trim() &&
          typeof item.color === "string" &&
          /^#[0-9a-f]{6}$/i.test(item.color),
      )
      .slice(0, 12)
      .map((item) => ({
        name: item.name.trim().slice(0, 20),
        color: item.color.toLowerCase(),
      }));
  }
  if (Object.keys(next).length === 0) {
    throw new Error("No valid preference keys found in file");
  }
  return next;
}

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

function SettingSection({ icon, title, subtitle, onReset, children }) {
  return (
    <section className="settings-section" aria-label={title}>
      <div className="settings-section-head">
        <div className="settings-section-title">
          <Icon name={icon} />
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="settings-section-sub">{subtitle}</p>}
          </div>
        </div>
        {onReset && (
          <Button variant="text" onClick={onReset}>
            Reset section
          </Button>
        )}
      </div>
      <m3e-list variant="segmented" className="seg-list settings-list">
        {children}
      </m3e-list>
    </section>
  );
}

/**
 * Editorial M3E Settings using pure @m3e/web controls
 * (<m3e-tabs>, <m3e-list variant="segmented">, <m3e-dropdown>, <m3e-slider>,
 * <m3e-switch>, <m3e-button-group variant="connected">).
 */
export function SettingsPanel({
  theme,
  fullPage = false,
  onDone,
  profileHref,
}) {
  const p = theme.prefs;
  const notify = useFeedback();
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
  const [importStatus, setImportStatus] = useState(null);
  const importInputRef = useRef(null);
  const calm = useReducedMotion() || p.motion === "off";
  const scheme = ["oled", "dusk"].includes(p.mode) ? "dark" : p.mode;
  const activeSpring = springFor(p);

  function showGroup(id) {
    return tab === "all" || tab === id;
  }

  function resetAll() {
    update(defaults);
    notify("Preferences reset");
  }

  function resetSection(sectionId, sectionTitle) {
    const keys = SECTION_RESET_KEYS[sectionId];
    if (!keys) return;
    const patch = {};
    for (const key of keys) {
      patch[key] = defaults[key];
    }
    update(patch);
    if (sectionTitle) {
      notify("Reset " + sectionTitle.toLowerCase() + " to defaults");
      setImportStatus({
        kind: "ok",
        msg: "Reset " + sectionTitle.toLowerCase() + " to defaults",
      });
    }
  }

  function saveCustomPalette() {
    const clean = presetName.trim().slice(0, 20);
    if (!clean || !/^#[0-9a-f]{6}$/i.test(p.color)) return;
    const existing = (p.savedPalettes || []).filter(
      (x) => x.name.toLowerCase() !== clean.toLowerCase(),
    );
    update({
      savedPalettes: [{ name: clean, color: p.color }, ...existing].slice(
        0,
        12,
      ),
    });
    setPresetName("");
    notify("Palette saved");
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
      notify("Preference backup downloaded");
      setImportStatus(null);
      setTimeout(() => setExported(false), 2000);
    } catch {
      setExported(false);
      notify("Couldn’t download your preferences", "error");
      setImportStatus({
        kind: "error",
        msg: "Couldn’t download your preferences. Please try again.",
      });
    }
  }

  async function handleImportFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 64 * 1024) {
      notify("File too large (max 64 KB)", "warning");
      setImportStatus({ kind: "error", msg: "File too large (max 64 KB)" });
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const patch = sanitizeImportedPrefs(parsed);
      update(patch);
      notify("Preferences imported");
      setImportStatus({
        kind: "ok",
        msg: "Imported " + Object.keys(patch).length + " preference settings",
      });
    } catch {
      notify("Couldn’t import preferences", "error");
      setImportStatus({
        kind: "error",
        msg: "Choose a valid SplitStay preferences JSON file.",
      });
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

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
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
                Default UPI ID, QR code &amp; received payment screenshots
              </span>
              <Icon slot="trailing" name="chevron_right" />
            </m3e-list-item>
          </m3e-list>
        </Link>
      )}

      <div className="settings-tabs">
        <m3e-tabs
          variant="primary"
          disable-pagination
          aria-label="Settings sections"
        >
          {SECTIONS.map(([id, label]) => (
            <m3e-tab key={id} selected={tab === id} onClick={() => setTab(id)}>
              {label}
            </m3e-tab>
          ))}
        </m3e-tabs>
      </div>

      <motion.div
        key={bounceKey + p.mode + p.color + p.variant}
        initial={calm ? false : { opacity: 0.92, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={activeSpring}
      >
        <Card className="preview settings-preview">
          <div className="settings-preview-head">
            <span className="settings-preview-meta">
              <Avatar name="Ananya" size={36} />
              <span className="settings-preview-stack">
                <small>Live preview</small>
                <span className="settings-preview-sub">
                  {p.variant.replace("-", " ")} · {p.springPreset || "balanced"}
                </span>
              </span>
            </span>
            <span className="settings-preview-mode">
              {MODE_LABELS[p.mode] || "Auto"}
            </span>
          </div>
          <div className="settings-preview-figure">
            <strong className="num">
              {p.hideAmounts ? "••••" : "₹2,480.00"}
            </strong>
            <m3e-linear-progress-indicator
              aria-label="Progress preview"
              variant="flat"
              value={68}
            />
          </div>
        </Card>
      </motion.div>

      <div className={fullPage ? "settings-grid" : "settings-stack"}>
        {showGroup("look") && (
          <SettingSection
            icon="palette"
            title="Look & colour"
            subtitle="Theme mode, seed colour, and contrast"
            onReset={() => resetSection("look", "Look & colour")}
          >
            {choiceRow(
              "dark_mode",
              "Theme",
              "System follows your device. OLED uses a black background.",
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
                        variant={p.variant}
                      />
                    </m3e-icon-button>
                  ))}
                </div>
                <div className="inline-form settings-preset-form">
                  <Field>
                    Save seed preset
                    <input
                      maxLength="20"
                      placeholder="Indigo night"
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
              description="How surface tints adapt to your seed colour"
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
            title="Layout & type"
            subtitle="Spacing, typeface, corners, and home cards"
            onReset={() => resetSection("layout", "Layout & type")}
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
                value={p.radius}
                onChange={(radius) => update({ radius })}
              />
            </SettingRow>
            {choiceRow(
              "sentiment_satisfied",
              "Avatar motion",
              calm
                ? "Animations are paused by reduced motion or Motion off."
                : "Always on makes flatmates bounce, including on phones.",
              "avatarMotion",
              {
                hover: "On hover",
                always: "Always on",
                static: "Static",
              },
            )}
            {[
              [
                "bar_chart",
                "showSpending",
                "Monthly spending chart",
                "Show trends card on Home",
              ],
              [
                "task_alt",
                "showChores",
                "My chores",
                "Show assigned chores on Home",
              ],
              [
                "history",
                "showActivity",
                "Recent activity",
                "Show recent updates on Home",
              ],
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
            title="Motion & springs"
            subtitle="Transition speed and feel"
            onReset={() => resetSection("motion", "Motion & springs")}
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
              "How crisp cards and dialogs feel",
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
              description="Replay the live preview entrance"
              trailing={
                <Button
                  slot="trailing"
                  variant="tonal"
                  icon="animation"
                  onClick={() => setBounceKey((k) => k + 1)}
                >
                  Test spring
                </Button>
              }
            />
          </SettingSection>
        )}

        {showGroup("audio") && (
          <SettingSection
            icon="volume_up"
            title="Sound & feedback"
            subtitle="Audio and haptics after confirmation"
            onReset={() => resetSection("audio", "Sound & feedback")}
          >
            <SettingRow
              icon="notifications_active"
              title="Completion sounds"
              description="Short tone after the server confirms an action"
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
            title="Privacy & data"
            subtitle="Amount visibility and local preference backup"
            onReset={() => resetSection("privacy", "Privacy & data")}
          >
            <SettingRow
              icon="visibility_off"
              title="Hide amounts"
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
              description="Move your settings between devices with a JSON file up to 64 KB. Your flat’s records stay private."
            >
              <div className="action-row">
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  aria-label="Import preferences JSON file"
                  onChange={handleImportFile}
                />
                <Button
                  variant="outlined"
                  icon={exported ? "check" : "download"}
                  onClick={exportSettings}
                >
                  {exported ? "Exported JSON" : "Export preferences"}
                </Button>
                <Button
                  variant="outlined"
                  icon="upload"
                  onClick={() => importInputRef.current?.click()}
                >
                  Import preferences
                </Button>
              </div>
              {importStatus && (
                <div
                  role={importStatus.kind === "error" ? "alert" : "status"}
                  className={
                    importStatus.kind === "error"
                      ? "inline-error"
                      : "status-inline pos"
                  }
                >
                  {importStatus.kind === "ok" && (
                    <span className="status-dot" aria-hidden="true" />
                  )}
                  {importStatus.msg}
                </div>
              )}
            </SettingRow>
          </SettingSection>
        )}
      </div>

      {fullPage && (
        <div className="gallery-footer">
          <Button variant="text" onClick={resetAll}>
            Reset defaults
          </Button>
          <Button variant="text" icon="arrow_upward" onClick={scrollToTop}>
            Jump to top
          </Button>
        </div>
      )}

      {!fullPage && onDone && (
        <div className="line settings-dialog-actions">
          <Button variant="text" onClick={resetAll}>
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

  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = p.scale + "%";
    return () => root.style.removeProperty("font-size");
  }, [p.scale]);
  const theme = { open: () => show(true), prefs: p, update, calm };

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
        "--round": p.radius + "px",
      }}
    >
      <MotionConfig
        reducedMotion={calm ? "always" : "user"}
        transition={activeSpring}
      >
        <FeedbackProvider>
        <AvatarMotion.Provider value={calm ? "static" : p.avatarMotion}>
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
        </AvatarMotion.Provider>
        </FeedbackProvider>
      </MotionConfig>
    </m3e-theme>
  );
}
