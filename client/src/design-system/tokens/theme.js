import {
  argbFromHex,
  hexFromArgb,
  themeFromSourceColor,
} from "@material/material-color-utilities";

const seed = "#006b54";
const theme = themeFromSourceColor(argbFromHex(seed));

export function applyTheme() {
  for (const mode of ["light", "dark"]) {
    const selector = mode === "dark" ? '[data-theme="dark"]' : ":root";
    const rules = Object.entries(theme.schemes[mode].toJSON())
      .map(
        ([role, color]) =>
          `--color-${role.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}: ${hexFromArgb(color)};`,
      )
      .join("");
    const style = document.createElement("style");
    style.textContent = `${selector}{${rules}}`;
    document.head.append(style);
  }
  const stored = localStorage.getItem("splitstay-theme");
  document.documentElement.dataset.theme =
    stored ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

export function toggleTheme() {
  const next =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("splitstay-theme", next);
}
