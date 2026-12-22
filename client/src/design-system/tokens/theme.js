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
  haptics: false,
};
export function preferences() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem("appearance")) };
  } catch {
    return defaults;
  }
}
export const spring = { type: "spring", stiffness: 350, damping: 29 };
