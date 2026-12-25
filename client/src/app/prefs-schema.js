import {
  VALID_MODES,
  defaults,
  FONT_FAMILIES,
  schemeVariants,
} from "../design-system/tokens/theme.js";

export const SETTINGS_SECTIONS = [
  ["all", "All"],
  ["look", "Look"],
  ["layout", "Layout"],
  ["motion", "Motion"],
  ["audio", "Audio"],
  ["privacy", "Privacy"],
];

export const MODE_LABELS = {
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
const VALID_AVATAR_MOTIONS = ["hover", "always", "static"];

export const SECTION_RESET_KEYS = {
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

export function sanitizeImportedPrefs(raw) {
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
  if (VALID_SPRINGS.includes(raw.springPreset)) next.springPreset = raw.springPreset;
  if (VALID_DENSITIES.includes(raw.density)) next.density = raw.density;
  if (typeof raw.font === "string" && Object.hasOwn(FONT_FAMILIES, raw.font)) next.font = raw.font;
  if (VALID_AVATAR_MOTIONS.includes(raw.avatarMotion)) next.avatarMotion = raw.avatarMotion;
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
