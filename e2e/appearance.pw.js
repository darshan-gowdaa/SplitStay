import { test, expect } from "@playwright/test";
test("appearance persists, respects reduced motion and supports keyboard dismissal", async ({
  page,
  context,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/register");
  const open = () =>
    page.getByRole("button", { name: "Appearance settings" }).click();
  await open();
  await page.getByText("OLED", { exact: true }).click();
  await page.getByLabel("Iris", { exact: true }).click();
  await page.getByLabel("Completion sounds").click();
  await page.getByRole("button", { name: "Settled", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("m3e-dialog")).toHaveCount(0);
  await page.reload();
  const theme = page.locator("m3e-theme");
  await expect(theme).toHaveAttribute("data-mode", "oled");
  await expect(theme).toHaveAttribute("data-motion", "off");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "oled");
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-mode", "oled");
  await page.goto("/register");
  await expect(theme).toHaveAttribute("data-mode", "oled");
  await open();
  await expect(page.getByLabel("Completion sounds")).toHaveJSProperty(
    "checked",
    true,
  );
  await page.getByText("Reset", { exact: true }).click();
  await page.getByText("Done", { exact: true }).click();
  await expect(theme).toHaveAttribute("data-mode", "light");
  await context.setOffline(true);
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "Offline",
  );
  await expect(page.getByRole("button", { name: "Register" })).toBeDisabled();
  await context.setOffline(false);
  await expect(page.getByRole("button", { name: "Register" })).toBeEnabled();
  expect(errors).toEqual([]);
});
