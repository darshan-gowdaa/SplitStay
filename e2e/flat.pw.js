import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const [width, colorScheme] of [
  [360, "dark"],
  [360, "light"],
  [1280, "light"],
])
  test("shared flat " + width + colorScheme, async ({ browser, baseURL }) => {
    const errors = [];
    async function register(name) {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 850 },
        colorScheme,
      });
      const p = await context.newPage();
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto("/register");
      await p.getByLabel("Name").fill(name, { timeout: 10000 });
      await p
        .getByLabel("Email")
        .fill(name + crypto.randomUUID() + "@example.org");
      await p.getByLabel("Password", { exact: true }).fill("LongPassword123");
      await p.getByRole("button", { name: "Register", exact: true }).click();
      if (colorScheme === "dark") {
        await p.getByRole("radiogroup", { name: "Theme" }).getByRole("radio", { name: "Dark", exact: true }).click();
      }
      await p.getByRole("button", { name: "Continue to households" }).click();
      await expect(
        p.getByRole("heading", { name: "Hi, " + name }),
      ).toBeVisible();
      return p;
    }
    async function checkAxe(p, label) {
      await expect(p).toHaveTitle(/.+/);
      await p.evaluate(
        () =>
          new Promise((resolve) => {
            const finite = document
              .getAnimations({ subtree: true })
              .filter(
                (a) => a.effect?.getComputedTiming?.().iterations !== Infinity,
              );
            const timer = setTimeout(resolve, 600);
            Promise.all(finite.map((a) => a.finished.catch(() => {}))).then(
              () => {
                clearTimeout(timer);
                requestAnimationFrame(() => requestAnimationFrame(resolve));
              },
            );
          }),
      );
      const result = await new AxeBuilder({ page: p }).analyze();
      if (result.violations.length) {
        console.log(
          label,
          JSON.stringify(
            result.violations.map((v) => ({
              id: v.id,
              nodes: v.nodes.map((n) => [n.target, n.html, n.failureSummary]),
            })),
            null,
            2,
          ),
        );
      }
      expect(
        result.violations.map((v) => v.id),
        label,
      ).toEqual([]);
    }
    const a = await register("Asha"),
      b = await register("Ben");
    const click = (p, text) =>
      p
        .getByRole("button", { name: text, exact: true })
        .click({ timeout: 10000 });
    const nav = (p, label) =>
      p.locator("nav m3e-nav-item:visible", { hasText: label }).click();
    await a.getByLabel("Household name").fill("Bandra");
    await click(a, "Create household");
    await nav(a, "Flat");
    await click(a, "New invite");
    const code = await a.locator(".invite-code code").innerText();
    const whatsapp = a.locator(
      'a[href*="wa.me"] img[src="/brands/whatsapp.png"]',
    );
    await expect(whatsapp).toBeVisible();
    await expect
      .poll(() => whatsapp.evaluate((img) => img.naturalWidth))
      .toBeGreaterThan(0);
    await b.getByLabel("Invite code").fill(code);
    await click(b, "Join household");
    await expect(
      b.locator("a.mobile-switcher:visible, a.switcher:visible", {
        hasText: "Bandra",
      }),
    ).toBeVisible();
    await expect(a.locator("nav m3e-nav-item[selected]:visible")).toHaveText(
      /Flat/,
    );
    await nav(a, "Home");
    await expect(a).toHaveURL(/\/households\/[a-f0-9]{24}$/);
    await a.reload();
    await expect(a.locator('[aria-label="Household pages"] m3e-nav-item:visible')).toHaveCount(5);
    await expect(a.locator("nav m3e-nav-item[selected]:visible")).toHaveText(
      /Home/,
    );
    await a.getByRole("button", { name: "Household settings", exact: true }).click();
    await expect(
      a.getByRole("heading", { name: "Settings", exact: true }),
    ).toBeVisible();
    await nav(a, "Bills");
    await expect(a).toHaveURL(/\/households\/[a-f0-9]{24}\/expenses$/);
    await a
      .getByRole("button", { name: "Add expense" })
      .first()
      .click({ timeout: 5000 });
    await a.getByLabel("Description").fill("Milk");
    await a.getByLabel("Amount").fill("90");
    await click(a, "Save expense");
    await expect(a.getByText("Milk", { exact: true })).toBeVisible();
    await checkAxe(a, "Bills " + width + colorScheme);
    await nav(a, "Home");
    await click(a, "Balance breakdown");
    await expect(
      a.getByRole("dialog", { name: "Balance breakdown" }),
    ).toBeVisible();
    const breakdown = a.locator('m3e-dialog[aria-label="Balance breakdown"]');
    await expect(breakdown).toContainText("+ ₹90.00");
    await expect(breakdown).toContainText("− ₹45.00");
    await a.keyboard.press("Escape");
    await expect(breakdown).toHaveCount(0);
    await a.locator(".ledger-row-button").filter({ hasText: "Milk" }).click();
    await expect(a.locator("m3e-expansion-panel[open]")).toContainText("Milk");
    await click(a, "All bills");
    await a.getByLabel("Search expenses").fill("Coffee");
    await expect(a.getByText("No expenses match your filter")).toBeVisible();
    await a.getByLabel("Search expenses").fill("Milk");
    await expect(a.getByText("1 matching bill")).toBeVisible();
    await nav(a, "Home");
    await click(a, "View 1 bill");
    await expect(a).toHaveURL(/expenses\?month=\d{4}-\d{2}/);
    await expect(a.getByText("Milk", { exact: true })).toBeVisible();
    await b.reload();
    await nav(b, "Settle");
    await expect(b).toHaveURL(/\/households\/[a-f0-9]{24}\/settlements$/);
    await click(b, "Record payment");
    await expect(
      b.locator("m3e-dialog").getByText(/outside the app/),
    ).toBeVisible();
    if (width === 360 && colorScheme === "dark") {
      const settlement = "**/api/households/*/settlements";
      await b.route(settlement, (route) =>
        route.fulfill({
          status: 503,
          json: { error: "Payment service unavailable" },
        }),
      );
      await b
        .locator("m3e-dialog")
        .getByRole("button", { name: "Record payment" })
        .click();
      await expect(b.locator('m3e-snackbar[data-tone="error"]')).toContainText(
        "Payment service unavailable",
      );
      await expect(
        b.locator("m3e-dialog").locator("input[inputmode=decimal]"),
      ).toHaveValue("45");
      await b.unroute(settlement);
    }
    await b
      .locator("m3e-dialog")
      .getByRole("button", { name: "Record payment" })
      .click();
    await expect(
      b.locator(".pill-badge", { hasText: "Pending" }),
    ).toBeVisible();
    await nav(a, "Home");
    await expect(a).toHaveURL(/\/households\/[a-f0-9]{24}$/);
    await a.goto(a.url() + "?page=1");
    await click(a, "Review");
    await expect(a).toHaveURL(/\/settlements\?[^#]*review=[a-f0-9]{24}/);
    await expect(a.locator('[data-review="true"]')).toContainText("Ben to Asha");
    await click(a, "Confirm");
    await click(a, "I received it");
    await expect(a.getByText("All settled")).toBeVisible();
    await checkAxe(a, "Settle " + width + colorScheme);
    await nav(a, "Chores");
    await a.getByLabel("Chore name").fill("Sweep");
    await click(a, "Assign chore");
    await click(a, "Mark done");
    await expect(
      a
        .locator(".task")
        .filter({ hasText: "Sweep" })
        .getByText(/Ben · Weekly/),
    ).toBeVisible();
    await checkAxe(a, "Chores " + width + colorScheme);
    await nav(a, "Home");
    await click(a, "Hide amounts");
    await expect(a.getByText(/₹/)).toHaveCount(0);
    await click(a, "Show amounts");
    await expect(a.getByText("₹0.00", { exact: true })).toBeVisible();
    await a.screenshot({
      path: "test-results/home-" + width + colorScheme + ".png",
      fullPage: false,
    });
    expect(await a.evaluate(() => document.documentElement.scrollWidth - document.body.clientWidth)).toBeLessThanOrEqual(0);
    await checkAxe(a, "Home " + width + colorScheme);
    await a.getByRole("link", { name: "SplitStay" }).click();
    await a.getByLabel("Household name").fill("Colaba");
    await click(a, "Create household");
    await nav(a, "Flat");
    await click(a, "New invite");
    await expect(a.locator(".invite-code code")).toBeVisible();
    await a.getByRole("link", { name: "SplitStay" }).click();
    await a.getByText(/Bandra/).click();
    await nav(a, "Flat");
    await expect(a.getByRole("heading", { name: "Your flat" })).toBeVisible();
    await expect(a.locator(".invite-code code")).toHaveCount(0);
    await a.getByLabel("Post a note for flatmates").fill("Recycling on Friday");
    await click(a, "Post");
    await expect(
      a.getByText("Recycling on Friday", { exact: true }),
    ).toBeVisible();
    if (width === 360 && colorScheme === "dark") {
      const noticePath = "**/api/households/*/notes/*";
      let rejectWrite;
      const response = new Promise((resolve) => {
        rejectWrite = resolve;
      });
      await a.route(noticePath, async (route) => {
        await response;
        await route.fulfill({
          status: 503,
          json: { error: "Notice service unavailable" },
        });
      });
      try {
        await click(a, "Unpin note");
        await expect(a.getByText("Pinned to Home")).toHaveCount(0);
      } finally {
        rejectWrite();
      }
      await expect(a.locator('m3e-snackbar[data-tone="error"]')).toContainText(
        "Notice service unavailable",
      );
      await expect(a.getByText("Pinned to Home")).toBeVisible();
      await a.unroute(noticePath);
    }
    await click(a, "Unpin note");
    await expect(a.locator('m3e-snackbar[data-tone="success"]')).toContainText(
      "Notice unpinned",
    );
    await expect(a.getByText("Pinned to Home")).toHaveCount(0);
    await click(a, "Pin note");
    await expect(a.getByText("Pinned to Home")).toBeVisible();
    await click(a, "Delete note");
    await expect(a.locator('m3e-snackbar[data-tone="success"]')).toContainText(
      "Notice deleted",
    );
    await expect(
      a.getByText("Recycling on Friday", { exact: true }),
    ).toHaveCount(0);
    await checkAxe(a, "Flat " + width + colorScheme);
    await a.getByText("Spending & move-out statement").click();
    const download = a.waitForEvent("download");
    await a.getByText("Download CSV").click();
    expect((await download).suggestedFilename()).toBe("splitstay.csv");
    await a.emulateMedia({ media: "print" });
    try {
      await expect(a.locator("nav")).toBeHidden();
      await expect(a.getByText(/Move-out statement/)).toBeVisible();
    } finally {
      await a.emulateMedia({ media: "screen" });
    }
    await click(b, "Log out");
    await expect(b.getByRole("button", { name: "Log in" })).toBeVisible();
    expect(errors).toEqual([]);
    await a.context().close();
    await b.context().close();
  });
