import { useEffect, useState, useSyncExternalStore } from "react";
import { MotionConfig } from "motion/react";
import { FeedbackProvider } from "../design-system/components/Feedback.jsx";
import { AvatarMotion } from "../design-system/components/Button.jsx";
import { colorSchemeFor, FONT_FAMILIES, preferences, savePreferences, springFor } from "../design-system/tokens/theme.js";

const motionPreference = "(prefers-reduced-motion: reduce)";
function watchMotionPreference(onChange) {
  const query = window.matchMedia(motionPreference);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function Appearance({ children }) {
  const [p, set] = useState(preferences);
  const [Panel, setPanel] = useState(null);
  const reducedMotion = useSyncExternalStore(
    watchMotionPreference,
    () => window.matchMedia(motionPreference).matches,
    () => false,
  );
  const calm = reducedMotion || p.motion === "off";
  const scheme = ["oled", "dusk"].includes(p.mode) ? "dark" : p.mode;
  useEffect(() => {
    if (p.font === "Roboto Flex") import("@fontsource-variable/roboto-flex");
  }, [p.font]);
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
  function open() {
    Promise.all([import("@m3e/web/dialog"), import("./SettingsPanel.jsx")]).then(([, mod]) => {
      setPanel(() => mod.SettingsPanel);
    });
  }
  const theme = { open, prefs: p, update, calm };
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
            {Panel && (
              <m3e-dialog open dismissible class="appearance-dialog" close-label="Close appearance settings" onclosed={() => setPanel(null)} aria-label="Appearance settings">
                <div slot="header" className="line"><h2>Appearance</h2></div>
                <Panel theme={theme} onDone={() => setPanel(null)} />
              </m3e-dialog>
            )}
          </AvatarMotion.Provider>
        </FeedbackProvider>
      </MotionConfig>
    </m3e-theme>
  );
}
