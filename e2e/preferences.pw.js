import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 360, height: 800 } });

test("avatar motion affects actual faces outside settings and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/design");
  const open = () =>
    page.getByRole("button", { name: "Appearance settings" }).click();
  await open();
  await page.getByText("Always on", { exact: true }).click();
  await page.getByText("Done", { exact: true }).click();
  await page.reload();
  const face = page.locator(".gallery-stack .blob-avatar").first();
  await expect(face).toHaveAttribute("data-avatar-motion", "always");
  const animations = () =>
    face.evaluate((node) =>
      node
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === "running")
        .map((a) => a.animationName),
    );
  await expect.poll(animations).toContain("avatar-hop");
  await expect.poll(async () => (await animations()).length).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(face).toHaveAttribute("data-avatar-motion", "static");
  expect(await animations()).toEqual([]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await open();
  await page.getByText("Static", { exact: true }).click();
  await page.getByText("Done", { exact: true }).click();
  await expect(face).toHaveAttribute("data-avatar-motion", "static");
  expect(await animations()).toEqual([]);
});

test("gallery validates paise, filters sample rows and recovers from empty results", async ({
  page,
}) => {
  await page.goto("/design");
  const amount = page.locator('input[inputmode="decimal"]');
  await amount.fill("0.009");
  await expect(amount).toHaveAttribute("aria-invalid", "true");
  await amount.fill("0.01");
  await expect(amount).toHaveValue("0.01");
  await expect(amount).not.toHaveAttribute(
    "aria-invalid",
    /^(true|grammar|spelling)$/,
  );
  await expect(page.getByText(/Enter an amount above zero/)).toHaveCount(0);
  const search = page.getByLabel("Search demo");
  await search.fill("kabir");
  await expect(page.getByText("1 of 3 expenses")).toBeVisible();
  await search.fill("unknown");
  await expect(page.getByText("No matching expenses")).toBeVisible();
  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(page.getByText("3 of 3 expenses")).toBeVisible();
});

test("settings reject malformed backups and import only valid preferences", async ({
  page,
}) => {
  await page.goto("/register");
  await page.getByRole("button", { name: "Appearance settings" }).click();
  const upload = (data) =>
    page.locator("m3e-dialog input[type=file]").setInputFiles({
      name: "prefs.json",
      mimeType: "application/json",
      buffer: Buffer.from(data),
    });
  await upload("{");
  await expect(
    page.getByText("Choose a valid SplitStay preferences JSON file."),
  ).toBeVisible();
  const sectionOrder = ["activity", "chores", "spending"];
  await upload(
    JSON.stringify({
      mode: "dusk",
      color: "invalid",
      sectionOrder,
      unknown: true,
    }),
  );
  await expect(page.locator("m3e-theme")).toHaveAttribute("data-mode", "dusk");
  const prefs = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("appearance")),
  );
  expect(prefs.sectionOrder).toEqual(sectionOrder);
  expect(prefs.color).not.toBe("invalid");
  expect(prefs).not.toHaveProperty("unknown");
});
