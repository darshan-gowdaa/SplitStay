import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { MotionConfig, motion } from "motion/react";
import { FeedbackProvider, useFeedback } from "../design-system/components/Feedback.jsx";
import { AvatarMotion, Button } from "../design-system/components/Button.jsx";
import { useSlideDirection } from "../design-system/components/Motion.jsx";
import { colorSchemeFor, defaults, FONT_FAMILIES, preferences, savePreferences, SPRINGS, springFor } from "../design-system/tokens/theme.js";
import { SECTION_RESET_KEYS, SETTINGS_SECTIONS, sanitizeImportedPrefs } from "./prefs-schema.js";
import { LookSection } from "./LookSection.jsx";
import { LayoutSection, MotionSection } from "./SettingsSections.jsx";
import { AudioSection, PrivacySection } from "./AudioPrivacySections.jsx";
import { SettingsOverview, SettingsPreview } from "./SettingsOverview.jsx";

const motionPreference = "(prefers-reduced-motion: reduce)";
function watchMotionPreference(onChange) {
  const query = window.matchMedia(motionPreference);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function SettingsPanel({ theme, fullPage = false, onDone, profileHref }) {
  const p = theme.prefs;
  const notify = useFeedback();
  const update = theme.update;
  const params = useParams();
  const resolvedProfileHref = profileHref || (fullPage && params?.householdId ? `/households/${params.householdId}/profile` : null);
  const panelId = useId();
  const [tab, setTab] = useState("all");
  const direction = useSlideDirection(SETTINGS_SECTIONS.findIndex(([id]) => id === tab));
  const [bounceKey, setBounceKey] = useState(0);
  const [exported, setExported] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const importInputRef = useRef(null);
  const calm = theme.calm;
  const scheme = ["oled", "dusk"].includes(p.mode) ? "dark" : p.mode;
  const activeSpring = springFor(p);
  const overview = fullPage && tab === "all";
  const showGroup = (id) => (!fullPage && tab === "all") || tab === id;
  const detailPreview = fullPage && ["look", "layout", "motion"].includes(tab);
  const preview = (
    <SettingsPreview
      prefs={p} calm={calm} bounceKey={bounceKey}
      onBounce={tab === "motion" ? () => setBounceKey((key) => key + 1) : undefined}
    />
  );

  function selectTab(next, focus = false) {
    if (!next || next === tab) return;
    setTab(next);
    if (fullPage) window.scrollTo({ top: 0, behavior: "instant" });
    if (focus) document.getElementById(panelId + "-" + next)?.focus({ preventScroll: true });
  }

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

  const panelRef = useRef(null);
  const [morph, setMorph] = useState(null);
  useEffect(() => {
    if (fullPage) return;
    const node = panelRef.current;
    const dialog = node?.closest("m3e-dialog");
    if (!node || !dialog) return;
    const syncShape = () => {
      const w = node.clientWidth || 1;
      const h = node.clientHeight || 1;
      const ratio = Math.min(2, Math.max(0.45, w / h));
      const radius = Math.round(20 + (ratio - 0.45) * 14);
      const asym = Math.round(14 + Math.min(34, (w / 18)));
      dialog.style.setProperty("--m3e-dialog-shape", `${radius}px`);
      setMorph({ radius, asym });
    };
    syncShape();
    const ro = new ResizeObserver(syncShape);
    ro.observe(node);
    window.addEventListener("resize", syncShape);
    return () => { ro.disconnect(); window.removeEventListener("resize", syncShape); };
  }, [fullPage, tab]);
  return (
    <div
      ref={panelRef}
      className={fullPage ? "settings-page" : "settings settings-in-dialog"}
      style={!fullPage && morph ? {
        "--morph-radius": `${morph.radius}px`,
        "--morph-asym": `${morph.asym}px`,
      } : undefined}
    >
      <div className="settings-tabs">
        <m3e-tabs
          variant="primary" disable-pagination={fullPage ? true : undefined} aria-label="Settings sections"
          onchange={(event) => selectTab(event.currentTarget.selectedTab?.dataset.section)}
        >
          {SETTINGS_SECTIONS.map(([id, label]) => (
            <m3e-tab
              key={id} id={panelId + "-" + id} data-section={id}
              aria-controls={panelId} selected={tab === id} onClick={() => selectTab(id)}
            >
              {fullPage && id === "all" ? "Overview" : fullPage && id === "look" ? "Appearance" : label}
            </m3e-tab>
          ))}
        </m3e-tabs>
      </div>
      {!fullPage && preview}
      <div id={panelId} role="tabpanel" aria-labelledby={panelId + "-" + tab} tabIndex={0} className="settings-tabpanel">
        <motion.div
          key={tab}
          initial={calm || !direction ? false : { x: direction * 8, opacity: 0.9 }}
          animate={{ x: 0, opacity: 1 }}
          transition={calm ? { duration: 0 } : { x: activeSpring, opacity: SPRINGS.effects }}
        >
          {overview ? (
            <SettingsOverview prefs={p} calm={calm} onSelect={(id) => selectTab(id, true)} profileHref={resolvedProfileHref} preview={preview} />
          ) : (
            <div className={fullPage ? "settings-detail" : "settings-stack"}>
              <div className="settings-stack">
                {showGroup("look") && <LookSection p={p} scheme={scheme} update={update} notify={notify} onReset={() => resetSection("look", "Look & colour")} />}
                {showGroup("layout") && <LayoutSection p={p} calm={calm} update={update} onReset={() => resetSection("layout", "Layout & type")} />}
                {showGroup("motion") && <MotionSection p={p} update={update} onReset={() => resetSection("motion", "Motion & springs")} />}
                {showGroup("audio") && <AudioSection p={p} update={update} onReset={() => resetSection("audio", "Sound & feedback")} />}
                {showGroup("privacy") && <PrivacySection p={p} update={update} exported={exported} importStatus={importStatus} importInputRef={importInputRef} onExport={exportSettings} onImportFile={handleImportFile} onReset={() => resetSection("privacy", "Privacy & data")} />}
              </div>
              {detailPreview && <div className="settings-detail-preview">{preview}</div>}
            </div>
          )}
        </motion.div>
      </div>
      {fullPage ? (
        <div className="gallery-footer">
          <Button variant="text" onClick={resetAll}>Reset defaults</Button>
          {!overview && <Button variant="text" icon="arrow_upward" onClick={() => window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" })}>Jump to top</Button>}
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
  const reducedMotion = useSyncExternalStore(
    watchMotionPreference,
    () => window.matchMedia(motionPreference).matches,
    () => false,
  );
  const calm = reducedMotion || p.motion === "off";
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
      style={{ "--font": FONT_FAMILIES[p.font], "--round": p.radius + "px" }}
    >
      <MotionConfig reducedMotion={calm ? "always" : "never"} transition={springFor(p)}>
        <FeedbackProvider>
          <AvatarMotion.Provider value={calm ? "static" : p.avatarMotion}>
            {children(theme)}
            {open && (
              <m3e-dialog open dismissible class="appearance-dialog" close-label="Close appearance settings" onclosed={() => show(false)} aria-label="Appearance settings">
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
