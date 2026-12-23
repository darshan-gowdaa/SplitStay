import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { FeedbackProvider, useFeedback } from "../design-system/components/Feedback.jsx";
import { Avatar, AvatarMotion, Button, Card, Icon } from "../design-system/components/Button.jsx";
import { colorSchemeFor, defaults, preferences, savePreferences, springFor } from "../design-system/tokens/theme.js";
import { MODE_LABELS, SECTION_RESET_KEYS, SETTINGS_SECTIONS, sanitizeImportedPrefs } from "./prefs-schema.js";
import { LookSection } from "./LookSection.jsx";
import { LayoutSection, MotionSection } from "./SettingsSections.jsx";
import { AudioSection, PrivacySection } from "./AudioPrivacySections.jsx";

export function SettingsPanel({ theme, fullPage = false, onDone, profileHref }) {
  const p = theme.prefs;
  const notify = useFeedback();
  const update = theme.update;
  const params = useParams();
  const resolvedProfileHref = profileHref || (fullPage && params?.householdId ? `/households/${params.householdId}/profile` : null);
  const [tab, setTab] = useState("all");
  const [bounceKey, setBounceKey] = useState(0);
  const [exported, setExported] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const importInputRef = useRef(null);
  const calm = useReducedMotion() || p.motion === "off";
  const scheme = ["oled", "dusk"].includes(p.mode) ? "dark" : p.mode;
  const activeSpring = springFor(p);
  const showGroup = (id) => tab === "all" || tab === id;

  function resetAll() { update(defaults); notify("Preferences reset"); }
  function resetSection(sectionId, sectionTitle) {
    const keys = SECTION_RESET_KEYS[sectionId];
    if (!keys) return;
    update(Object.fromEntries(keys.map((key) => [key, defaults[key]])));
    notify("Reset " + sectionTitle.toLowerCase() + " to defaults");
    setImportStatus({ kind: "ok", msg: "Reset " + sectionTitle.toLowerCase() + " to defaults" });
  }
  function exportSettings() {
    try {
      const url = URL.createObjectURL(new Blob([JSON.stringify(p, null, 2)], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url; a.download = "splitstay-preferences.json"; a.click();
      URL.revokeObjectURL(url);
      setExported(true); notify("Preference backup downloaded"); setImportStatus(null);
      setTimeout(() => setExported(false), 2000);
    } catch {
      setExported(false); notify("Couldn’t download your preferences", "error");
      setImportStatus({ kind: "error", msg: "Couldn’t download your preferences. Please try again." });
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
      const patch = sanitizeImportedPrefs(JSON.parse(await file.text()));
      update(patch); notify("Preferences imported");
      setImportStatus({ kind: "ok", msg: `Imported ${Object.keys(patch).length} preference settings` });
    } catch {
      notify("Couldn’t import preferences", "error");
      setImportStatus({ kind: "error", msg: "Choose a valid SplitStay preferences JSON file." });
    }
  }

  return (
    <div className={fullPage ? "settings-page" : "settings"}>
      {fullPage && resolvedProfileHref && (
        <Link href={resolvedProfileHref} className="settings-profile-link">
          <m3e-list variant="segmented" className="seg-list settings-list">
            <m3e-list-item className="settings-row">
              <Icon slot="leading" name="account_circle" />
              <span className="settings-row-title">Profile</span>
              <span slot="supporting-text" className="settings-row-desc">Default UPI ID, QR code &amp; received payment screenshots</span>
              <Icon slot="trailing" name="chevron_right" />
            </m3e-list-item>
          </m3e-list>
        </Link>
      )}
      <div className="settings-tabs">
        <m3e-tabs variant="primary" disable-pagination aria-label="Settings sections">
          {SETTINGS_SECTIONS.map(([id, label]) => (
            <m3e-tab key={id} selected={tab === id} onClick={() => setTab(id)}>{label}</m3e-tab>
          ))}
        </m3e-tabs>
      </div>
      <motion.div key={bounceKey + p.mode + p.color + p.variant} initial={calm ? false : { opacity: 0.92, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={activeSpring}>
        <Card className="preview settings-preview">
          <div className="settings-preview-head">
            <span className="settings-preview-meta">
              <Avatar name="Ananya" size={36} />
              <span className="settings-preview-stack">
                <small>Live preview</small>
                <span className="settings-preview-sub">{p.variant.replace("-", " ")} · {p.springPreset || "balanced"}</span>
              </span>
            </span>
            <span className="settings-preview-mode">{MODE_LABELS[p.mode] || "Auto"}</span>
          </div>
          <div className="settings-preview-figure">
            <strong className="num">{p.hideAmounts ? "••••" : "₹2,480.00"}</strong>
            <m3e-linear-progress-indicator aria-label="Progress preview" variant="flat" value={68} />
          </div>
        </Card>
      </motion.div>
      <div className={fullPage ? "settings-grid" : "settings-stack"}>
        {showGroup("look") && <LookSection p={p} scheme={scheme} update={update} notify={notify} onReset={() => resetSection("look", "Look & colour")} />}
        {showGroup("layout") && <LayoutSection p={p} calm={calm} update={update} onReset={() => resetSection("layout", "Layout & type")} />}
        {showGroup("motion") && <MotionSection p={p} update={update} onBounce={() => setBounceKey((k) => k + 1)} onReset={() => resetSection("motion", "Motion & springs")} />}
        {showGroup("audio") && <AudioSection p={p} update={update} onReset={() => resetSection("audio", "Sound & feedback")} />}
        {showGroup("privacy") && <PrivacySection p={p} update={update} exported={exported} importStatus={importStatus} importInputRef={importInputRef} onExport={exportSettings} onImportFile={handleImportFile} onReset={() => resetSection("privacy", "Privacy & data")} />}
      </div>
      {fullPage ? (
        <div className="gallery-footer">
          <Button variant="text" onClick={resetAll}>Reset defaults</Button>
          <Button variant="text" icon="arrow_upward" onClick={() => window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" })}>Jump to top</Button>
        </div>
      ) : onDone && (
        <div className="line settings-dialog-actions">
          <Button variant="text" onClick={resetAll}>Reset</Button>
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
  useEffect(() => {
    document.documentElement.dataset.mode = p.mode;
    document.documentElement.style.colorScheme = colorSchemeFor(p.mode);
  }, [p.mode]);
  useEffect(() => {
    document.documentElement.style.fontSize = p.scale + "%";
    return () => document.documentElement.style.removeProperty("font-size");
  }, [p.scale]);
  function update(changes) {
    set((prev) => { const next = { ...prev, ...changes }; savePreferences(next); return next; });
  }
  const theme = { open: () => show(true), prefs: p, update, calm };
  return (
    <m3e-theme
      color={p.color} scheme={scheme} variant={p.variant} contrast={p.contrast}
      motion={p.motion === "standard" ? "standard" : "expressive"} density={p.density === "compact" ? -1 : 0}
      data-mode={p.mode} data-density={p.density} data-motion={calm ? "off" : p.motion}
      style={{ "--font": p.font === "System" ? "system-ui" : '"Roboto Flex Variable",sans-serif', "--round": p.radius + "px" }}
    >
      <MotionConfig reducedMotion={calm ? "always" : "user"} transition={springFor(p)}>
        <FeedbackProvider>
          <AvatarMotion.Provider value={calm ? "static" : p.avatarMotion}>
            {children(theme)}
            {open && (
              <m3e-dialog open dismissible close-label="Close appearance settings" onclosed={() => show(false)} aria-label="Appearance settings">
                <div slot="header" className="line"><h2>Appearance</h2></div>
                <SettingsPanel theme={theme} onDone={() => show(false)} />
              </m3e-dialog>
            )}
          </AvatarMotion.Provider>
        </FeedbackProvider>
      </MotionConfig>
    </m3e-theme>
  );
}
