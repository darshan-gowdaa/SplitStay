import "@m3e/web/theme";
export const palettes = {
  Ocean: "#255cba",
  Lagoon: "#006879",
  Fern: "#3b754e",
  Iris: "#6953ba",
  Rose: "#ae385c",
  Mango: "#985210",
  Olive: "#586624",
  Clay: "#934b3c",
};
export const schemeVariants = [
  "tonal-spot",
  "expressive",
  "vibrant",
  "neutral",
  "monochrome",
  "fidelity",
  "content",
  "rainbow",
  "fruit-salad",
];
export const VALID_MODES = ["auto", "light", "dark", "dusk", "oled"];
export const colorSchemeFor = (mode) =>
  mode === "auto" ? "light dark" : mode === "light" ? "light" : "dark";

/** Orion Store / Material 3 Expressive spring physics presets. */
export const SPRINGS = {
  snappy: { type: "spring", stiffness: 560, damping: 32, mass: 0.9 },
  balanced: { type: "spring", stiffness: 380, damping: 28, mass: 1 },
  playful: { type: "spring", stiffness: 320, damping: 20, mass: 0.95 },
  standard: { type: "spring", stiffness: 420, damping: 40, mass: 1 },
  effects: { type: "spring", stiffness: 500, damping: 44, mass: 1 },
};
export const spring = SPRINGS.balanced;

export function springFor(prefs = {}) {
  if (prefs.motion === "standard") return SPRINGS.standard;
  return SPRINGS[prefs.springPreset] || SPRINGS.balanced;
}

export const DEFAULT_SECTION_ORDER = ["spending", "chores", "activity"];
export const FONT_FAMILIES = {
  "Google Sans": "var(--default-font)",
  "Roboto Flex": '"Roboto Flex Variable", system-ui, sans-serif',
  System: "system-ui, sans-serif",
};

export const defaults = {
  mode: "auto",
  color: palettes.Ocean,
  variant: "tonal-spot",
  contrast: "standard",
  motion: "expressive",
  springPreset: "balanced",
  density: "comfortable",
  radius: 20,
  font: "Google Sans",
  scale: 100,
  avatarMotion: "hover",
  sound: false,
  volume: 60,
  haptics: false,
  hideAmounts: false,
  showSpending: true,
  showChores: true,
  showActivity: true,
  sectionOrder: DEFAULT_SECTION_ORDER,
  savedPalettes: [],
};

export function preferences() {
  if (typeof window === "undefined") return defaults;
  try {
    const raw = JSON.parse(localStorage.getItem("appearance") || "{}");
    const legacyHide = localStorage.getItem("hide-dashboard") === "yes";
    const mode = VALID_MODES.includes(raw.mode) ? raw.mode : defaults.mode;
    const savedPalettes = Array.isArray(raw.savedPalettes)
      ? raw.savedPalettes
          .filter(
            (x) =>
              x &&
              typeof x.name === "string" &&
              /^#[0-9a-f]{6}$/i.test(x.color),
          )
          .slice(0, 12)
      : [];
    return {
      ...defaults,
      ...raw,
      scale: Number.isFinite(raw.scale)
        ? Math.min(135, Math.max(90, raw.scale))
        : defaults.scale,
      radius: Number.isFinite(raw.radius)
        ? Math.min(36, Math.max(12, raw.radius))
        : defaults.radius,
      avatarMotion: ["always", "static", "hover"].includes(raw.avatarMotion)
        ? raw.avatarMotion
        : defaults.avatarMotion,
      mode,
      font: typeof raw.font === "string" && Object.hasOwn(FONT_FAMILIES, raw.font) ? raw.font : defaults.font,
      savedPalettes,
      hideAmounts:
        raw.hideAmounts !== undefined ? Boolean(raw.hideAmounts) : legacyHide,
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(next) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("appearance", JSON.stringify(next));
    localStorage.setItem("hide-dashboard", next.hideAmounts ? "yes" : "no");
    const mode = VALID_MODES.includes(next.mode) ? next.mode : "auto";
    document.cookie =
      "splitstay_mode=" + mode + "; path=/; max-age=31536000; SameSite=Lax";
    document.documentElement.dataset.mode = mode;
    document.documentElement.style.colorScheme = colorSchemeFor(mode);
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
