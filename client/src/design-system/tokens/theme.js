import "@m3e/web/theme";
export const palettes = {
  Fern: "#3b754e",
  Lagoon: "#006879",
  Iris: "#6953ba",
  Rose: "#ae385c",
  Mango: "#985210",
  Olive: "#586624",
  Ocean: "#255cba",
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
export const defaults = {
  mode: "auto",
  color: palettes.Fern,
  variant: "tonal-spot",
  contrast: "standard",
  motion: "expressive",
  density: "comfortable",
  font: "Roboto Flex",
  scale: 100,
  sound: false,
  volume: 60,
  haptics: false,
  hideAmounts: false,
  showSpending: true,
  showChores: true,
  showActivity: true,
};
export function preferences() {
  if (typeof window === "undefined") return defaults;
  try {
    const raw = JSON.parse(localStorage.getItem("appearance") || "{}");
    const legacyHide = localStorage.getItem("hide-dashboard") === "yes";
    return {
      ...defaults,
      ...raw,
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
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
export const spring = { type: "spring", stiffness: 350, damping: 29 };
