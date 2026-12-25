import { expect, test } from "@playwright/test";

async function createHousehold(page, baseURL) {
  const headers = { origin: baseURL, "x-splitstay": "1" };
  const register = await page.request.post("/api/auth/register", {
    headers,
    data: { name: "Asha", email: `asha-${crypto.randomUUID()}@example.org`, password: "LongPassword123" },
  });
  await expect(register).toBeOK();
  const household = await page.request.post("/api/households", { headers, data: { name: "Receipt test" } });
  await expect(household).toBeOK();
  const { id } = await household.json();
  return id;
}

test("receipt editing and bill sorting keep row identity", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 1100, height: 1100 });
  const id = await createHousehold(page, baseURL);
  await page.goto(`/households/${id}/expenses?add=1`);
  await page.locator('[slot="header"]').filter({ hasText: /More options/ }).click();
  await page.locator('[slot="header"]').filter({ hasText: /Itemize receipt/ }).click();

  const items = page.getByRole("list", { name: "Receipt items" });
  const rows = items.getByRole("listitem");
  await page.getByRole("button", { name: "Add item", exact: true }).click();
  await rows.nth(0).getByPlaceholder("e.g. Paneer tikka").fill("Milk");
  await rows.nth(0).getByPlaceholder("0.00").fill("10");
  await rows.nth(1).getByPlaceholder("e.g. Paneer tikka").fill("Bread");
  await rows.nth(1).getByPlaceholder("0.00").fill("20");

  const handle = rows.nth(0).locator(".receipt-grip");
  await items.scrollIntoViewIfNeeded();
  const start = await handle.boundingBox();
  const end = await rows.nth(1).boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2, end.y + end.height / 2 + 25, { steps: 14 });
  await page.mouse.up();
  await expect(rows.first().getByPlaceholder("e.g. Paneer tikka")).toHaveValue("Bread");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("m3e-theme")).toHaveAttribute("data-motion", "off");
  await rows.first().getByRole("button", { name: "Move item 1 down" }).press("Enter");
  await expect(rows.first().getByPlaceholder("e.g. Paneer tikka")).toHaveValue("Milk");
  await rows.first().getByRole("button", { name: "Remove item 1" }).click();
  await expect(rows).toHaveCount(1);
  await rows.first().getByPlaceholder("0.00").fill("30");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(rows.first().getByPlaceholder("0.00")).toHaveValue("10");
  await expect(rows.last().getByPlaceholder("0.00")).toHaveValue("30");
  await page.getByRole("button", { name: "Apply to exact split" }).click();
  await expect(page.locator("input[name=total]")).toHaveValue("42");
  await page.getByLabel("Description").fill("Apple receipt");
  await page.getByRole("button", { name: "Save expense", exact: true }).click();
  await page.getByRole("button", { name: "Add expense", exact: true }).click();
  await page.getByLabel("Description").fill("Zebra receipt");
  await page.getByLabel("Amount").fill("10");
  await page.getByRole("button", { name: "Save expense", exact: true }).click();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  const bills = page.locator("m3e-expansion-panel");
  const apple = bills.filter({ hasText: "Apple receipt" });
  await apple.locator('[slot="header"]').click();
  await expect(apple).toHaveAttribute("open", "");
  await expect(bills.first()).toContainText("Zebra receipt");
  const { promise, resolve } = Promise.withResolvers();
  await page.route("**/api/households/*/expenses?**sort=title", async (route) => {
    await promise;
    await route.continue();
  });
  try {
    await page.getByRole("combobox", { name: "Sort" }).click();
    await page.getByRole("option", { name: "Title A–Z" }).click();
    await expect(bills.first()).toContainText("Zebra receipt");
    await expect(apple).toHaveAttribute("open", "");
  } finally {
    resolve();
  }
  await expect(bills.first()).toContainText("Apple receipt");
  await expect(apple).toHaveAttribute("open", "");
});

test("settings tabs update their panel and follow live motion preferences", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("button", { name: "Appearance settings" }).click();
  const tabs = page.locator("m3e-tabs");
  const layout = tabs.getByRole("tab", { name: "Layout" });
  await layout.press("Enter");
  await expect(layout).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("heading", { name: "Layout & type" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Look & colour" })).toHaveCount(0);
  await expect(tabs).toHaveCSS("--m3e-slide-animation-duration", /^(290ms|0?\.29s)$/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(tabs).toHaveCSS("--m3e-slide-animation-duration", /^0m?s$/);
});

test("settings overview opens focused controls and persists typeface choices", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const id = await createHousehold(page, baseURL);
  await page.goto(`/households/${id}/settings`);
  const theme = page.locator("m3e-theme");
  await expect(theme).toHaveCSS("font-family", /Google Sans Variable/);
  const fontLoaded = await page.evaluate(async () => (
    await document.fonts.load('400 16px "Google Sans Variable"', "Settings")
  ).length > 0);
  expect(fontLoaded).toBe(true);
  await page.getByRole("button", { name: /^Layout & type/ }).click();
  await expect(page.getByRole("tab", { name: "Layout", exact: true })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Layout & type" })).toBeVisible();
  const badge = page.getByRole("region", { name: "Layout & type" }).locator(".settings-section-icon");
  const { dx, dy } = await badge.evaluate((el) => {
    const circle = el.getBoundingClientRect();
    const icon = el.querySelector("m3e-icon").getBoundingClientRect();
    return {
      dx: Math.abs(circle.x + circle.width / 2 - icon.x - icon.width / 2),
      dy: Math.abs(circle.y + circle.height / 2 - icon.y - icon.height / 2),
    };
  });
  expect(dx).toBeLessThan(1);
  expect(dy).toBeLessThan(1);
  await page.getByRole("radio", { name: "Roboto Flex", exact: true }).click();
  await expect(theme).toHaveCSS("font-family", /^"Roboto Flex Variable"/);
  await page.reload();
  await expect(theme).toHaveCSS("font-family", /^"Roboto Flex Variable"/);
  await page.setViewportSize({ width: 390, height: 850 });
  await page.getByRole("button", { name: /^Motion & springs/ }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.getByRole("button", { name: "Test spring" })).toBeDisabled();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.body.clientWidth)).toBeLessThanOrEqual(0);
});

test("flatmate names expand and desktop account control follows the active page", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 1660, height: 850 });
  const id = await createHousehold(page, baseURL);
  const names = ["Asha", "Aditi", "Kabir", "Meera", "Neel", "Riya"];
  await page.route(`**/api/households/${id}?*`, async (route) => {
    const response = await route.fetch();
    const flat = await response.json();
    const members = names.slice(1).map((name) => ({ uid: name, name, role: "member" }));
    await route.fulfill({ response, json: { ...flat, members: [...flat.members, ...members] } });
  });
  await page.goto("/households/" + id);
  const group = page.getByRole("button", { name: "Flatmates (6)" });
  await expect(group).toContainText("+1");
  const collapsed = await group.boundingBox();
  await group.hover();
  const nameLabels = group.locator(".flatmate-avatar-name");
  await expect(nameLabels).toHaveText(names);
  await expect(group).toHaveAccessibleDescription(names.join(", "));
  await expect.poll(async () => (await group.boundingBox()).width).toBeGreaterThan(collapsed.width + 40);
  await group.getByText("Riya", { exact: true }).hover();
  await expect(group).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(group).toHaveAttribute("aria-expanded", "false");
  await expect.poll(async () => (await group.boundingBox()).width).toBeLessThan(collapsed.width + 2);

  const account = page.getByRole("navigation", { name: "Account pages" });
  const profile = account.getByRole("button", { name: "Profile" });
  const setting = account.getByRole("button", { name: "Household settings" });
  const marker = page.locator(".desktop-rail-indicator");
  const verifyShell = async () => {
    const { leftGap, rightGap, overflow } = await page.evaluate(() => {
      const root = document.documentElement;
      const content = document.querySelector("main.has-nav").getBoundingClientRect();
      const rail = document.querySelector(".household-nav").getBoundingClientRect();
      return {
        leftGap: content.left - rail.right,
        rightGap: document.body.getBoundingClientRect().right - content.right,
        overflow: root.scrollWidth - document.body.clientWidth,
      };
    });
    expect(Math.abs(leftGap - rightGap)).toBeLessThan(2);
    expect(overflow).toBeLessThanOrEqual(0);
  };
  await verifyShell();
  const homeY = (await marker.boundingBox()).y;
  await profile.click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(marker).toHaveAttribute("data-active", "Profile");
  await expect.poll(async () => (await marker.boundingBox()).y).toBeGreaterThan(homeY + 200);
  await setting.click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(marker).toHaveAttribute("data-active", "Settings");
  await expect(page.getByRole("heading", { name: "Live preview" })).toBeVisible();
  await verifyShell();
  await page.getByRole("button", { name: /^Layout & type/ }).click();
  await expect(page.getByRole("heading", { name: "Layout & type" })).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 250));
  await expect(page.locator("html")).toHaveAttribute("data-scrolling", "");
  await expect(page.locator("html")).not.toHaveAttribute("data-scrolling");

  await page.setViewportSize({ width: 390, height: 850 });
  await expect(account).toBeHidden();
  await expect(page.getByRole("link", { name: "Open profile" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Household settings" })).toBeVisible();
});

test("motion mode and spring feel update tokens, preview, aria state, and persist", async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const id = await createHousehold(page, baseURL);
  await page.goto(`/households/${id}/settings`);
  await page.getByRole("button", { name: /^Motion & springs/ }).click();

  const theme = page.locator("m3e-theme");
  const motionGroup = page.getByRole("radiogroup", { name: "Motion mode" });
  const springGroup = page.getByRole("radiogroup", { name: "Spring feel" });
  const previewShape = page.locator(".settings-preview-shape");
  const tabs = page.locator("m3e-tabs");

  const readTokens = () => theme.evaluate((el) => {
    const cs = getComputedStyle(el);
    return {
      motionProp: el.motion,
      dataMotion: el.dataset.motion,
      dataSpring: el.dataset.spring,
      easeFast: cs.getPropertyValue("--ease-spring-fast").trim(),
      easeSpatial: cs.getPropertyValue("--ease-motion-spatial").trim(),
      durFast: cs.getPropertyValue("--motion-duration-fast").trim(),
      durSpatial: cs.getPropertyValue("--motion-duration-spatial").trim(),
      durTab: cs.getPropertyValue("--motion-duration-tab").trim(),
    };
  });

  // Initial state: expressive + balanced
  await expect(motionGroup.getByRole("radio", { name: "Expressive" })).toHaveAttribute("aria-checked", "true");
  await expect(springGroup.getByRole("radio", { name: "Balanced" })).toHaveAttribute("aria-checked", "true");
  await expect(motionGroup.getByRole("radio", { name: "Expressive" })).not.toHaveAttribute("aria-pressed");
  const balanced = await readTokens();
  expect(balanced.dataMotion).toBe("expressive");
  expect(balanced.dataSpring).toBe("balanced");
  expect(balanced.motionProp).toBe("expressive");
  expect(balanced.easeSpatial).not.toBe("");
  expect(balanced.durSpatial).toMatch(/^(340ms|0?\.34s)$/);

  // Re-clicking already-selected radio must keep it checked (no toggle-off bug)
  await motionGroup.getByRole("radio", { name: "Expressive" }).click();
  await expect(motionGroup.getByRole("radio", { name: "Expressive" })).toHaveAttribute("aria-checked", "true");

  // Spring feel: Snappy
  await springGroup.getByRole("radio", { name: "Snappy" }).click();
  await expect(springGroup.getByRole("radio", { name: "Snappy" })).toHaveAttribute("aria-checked", "true");
  await expect(theme).toHaveAttribute("data-spring", "snappy");
  const snappy = await readTokens();
  expect(snappy.easeFast).not.toBe(balanced.easeFast);
  expect(snappy.easeSpatial).not.toBe(balanced.easeSpatial);
  expect(snappy.durSpatial).toMatch(/^(220ms|0?\.22s)$/);
  await expect(tabs).toHaveCSS("--m3e-slide-animation-duration", /^(190ms|0?\.19s)$/);

  // Spring feel: Playful (and verify live preview shape triggers motion immediately)
  const beforeStyle = await previewShape.getAttribute("style");
  await springGroup.getByRole("radio", { name: "Playful" }).click();
  await expect(springGroup.getByRole("radio", { name: "Playful" })).toHaveAttribute("aria-checked", "true");
  await expect(theme).toHaveAttribute("data-spring", "playful");
  const playful = await readTokens();
  expect(playful.easeFast).not.toBe(snappy.easeFast);
  expect(playful.easeSpatial).not.toBe(balanced.easeSpatial);
  expect(playful.durSpatial).toMatch(/^(480ms|0?\.48s)$/);
  await expect(tabs).toHaveCSS("--m3e-slide-animation-duration", /^(390ms|0?\.39s)$/);
  await expect.poll(async () => await previewShape.getAttribute("style")).not.toBe(beforeStyle);
  await expect(page.locator(".settings-preview-actions")).toContainText("Expressive · Playful");

  // Motion mode: Smooth (steady damped curve overrides spring curve while keeping saved spring)
  await motionGroup.getByRole("radio", { name: "Smooth" }).click();
  await expect(motionGroup.getByRole("radio", { name: "Smooth" })).toHaveAttribute("aria-checked", "true");
  await expect(theme).toHaveAttribute("data-motion", "standard");
  await expect(theme).toHaveAttribute("data-spring", "playful");
  const smooth = await readTokens();
  expect(smooth.motionProp).toBe("standard");
  expect(smooth.easeFast).not.toBe(playful.easeFast);
  expect(smooth.easeSpatial).toBe(smooth.easeFast);
  expect(smooth.durSpatial).toMatch(/^(280ms|0?\.28s)$/);
  await expect(page.getByText("Saved for Expressive mode. Smooth uses a steady damped curve.")).toBeVisible();

  // Motion mode: Off (pauses transitions & disables Test spring)
  await motionGroup.getByRole("radio", { name: "Off" }).click();
  await expect(motionGroup.getByRole("radio", { name: "Off" })).toHaveAttribute("aria-checked", "true");
  await expect(theme).toHaveAttribute("data-motion", "off");
  const off = await readTokens();
  expect(off.durSpatial).toMatch(/^0m?s$/);
  await expect(page.getByRole("button", { name: "Test spring" })).toBeDisabled();
  await expect(page.getByText("Saved for Expressive mode. Motion is currently Off.")).toBeVisible();

  // Reload persistence for Off + Playful
  await page.reload();
  await expect(theme).toHaveAttribute("data-motion", "off");
  await expect(theme).toHaveAttribute("data-spring", "playful");
  await page.getByRole("button", { name: /^Motion & springs/ }).click();
  await expect(motionGroup.getByRole("radio", { name: "Off" })).toHaveAttribute("aria-checked", "true");
  await expect(springGroup.getByRole("radio", { name: "Playful" })).toHaveAttribute("aria-checked", "true");
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("appearance") || "{}"));
  expect(saved.motion).toBe("off");
  expect(saved.springPreset).toBe("playful");

  // Switch back to Expressive and verify OS reduced motion overrides with clear inline note
  await motionGroup.getByRole("radio", { name: "Expressive" }).click();
  await expect(theme).toHaveAttribute("data-motion", "expressive");
  await expect(page.getByRole("button", { name: "Test spring" })).toBeEnabled();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(theme).toHaveAttribute("data-motion", "off");
  await expect(page.getByText("Paused by your OS reduced-motion setting.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Test spring" })).toBeDisabled();
});
