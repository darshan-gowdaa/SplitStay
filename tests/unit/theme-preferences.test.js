import { describe, expect, it } from "vitest";
import {
  colorSchemeFor,
  defaults,
  palettes,
  springFor,
  VALID_MODES,
} from "../../client/src/design-system/tokens/theme.js";
import { balanceLabel } from "../../client/src/lib/format.js";

describe("theme & balance helpers", () => {
  it("defaults to blue tonal (Ocean + tonal-spot)", () => {
    expect(defaults.color).toBe(palettes.Ocean);
    expect(defaults.color).toBe("#255cba");
    expect(defaults.variant).toBe("tonal-spot");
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
