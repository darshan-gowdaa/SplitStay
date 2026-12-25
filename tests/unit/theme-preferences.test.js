import { describe, expect, it } from "vitest";
import {
  colorSchemeFor,
  defaults,
  palettes,
  springFor,
  VALID_MODES,
} from "../../client/src/design-system/tokens/theme.js";
import { balanceLabel } from "../../client/src/lib/format.js";
import { sanitizeImportedPrefs } from "../../client/src/app/prefs-schema.js";

describe("theme & balance helpers", () => {
  it("defaults to light mode with Ocean rainbow palette", () => {
    expect(defaults.mode).toBe("light");
    expect(defaults.color).toBe(palettes.Ocean);
    expect(defaults.color).toBe("#255cba");
    expect(defaults.variant).toBe("rainbow");
    expect(defaults.sound).toBe(false);
    expect(VALID_MODES).toEqual(["auto", "light", "dark", "dusk", "oled"]);
  });

  it("maps theme modes to native CSS color-scheme", () => {
    expect(colorSchemeFor("auto")).toBe("light dark");
    expect(colorSchemeFor("light")).toBe("light");
    expect(colorSchemeFor("dark")).toBe("dark");
    expect(colorSchemeFor("dusk")).toBe("dark");
    expect(colorSchemeFor("oled")).toBe("dark");
  });

  it("defaults to Google Sans and accepts supported typefaces in preference backups", () => {
    expect(defaults.font).toBe("Google Sans");
    for (const font of ["Google Sans", "Roboto Flex", "System"]) {
      expect(sanitizeImportedPrefs({ font })).toEqual({ font });
    }
    expect(sanitizeImportedPrefs({ mode: "light", font: "Unknown" })).toEqual({ mode: "light" });
  });

  it("resolves Orion spring presets accurately", () => {
    expect(springFor({ motion: "expressive", springPreset: "snappy" }).stiffness).toBeGreaterThan(500);
    expect(springFor({ motion: "expressive", springPreset: "playful" }).damping).toBeLessThan(25);
    expect(springFor({ motion: "standard", springPreset: "playful" }).damping).toBeGreaterThanOrEqual(40);
  });

  it("formats balanceLabel consistently across positive, negative and zero", () => {
    expect(balanceLabel(0)).toBe("All settled");
    expect(balanceLabel(12500)).toContain("Gets back");
    expect(balanceLabel(-12500)).toContain("Owes");
  });
});
