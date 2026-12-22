import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const [width, colorScheme] of [
  [360, "dark"],
  [360, "light"],
  [1280, "light"],
])
  test("shared flat " + width + colorScheme, async ({ browser, baseURL }) => {
    async function register(name) {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 850 },
        colorScheme,
      });
      const p = await context.newPage();
      p.on("pageerror", (e) => console.log(e.message));
      await p.goto("/register");
      await p.getByLabel("Name").fill(name, { timeout: 5000 });
      await p
        .getByLabel("Email")
        .fill(name + crypto.randomUUID() + "@example.org");
      await p.getByLabel("Password").fill("LongPassword123");
      await p.getByText("Register", { exact: true }).click();
      await expect(p.getByText("Hi, " + name)).toBeVisible();
      return p;
    }
    const a = await register("Asha"),
      b = await register("Ben");
    const click = (p, text) =>
      p
        .getByRole("button", { name: text, exact: true })
        .click({ timeout: 5000 });
    await a.getByLabel("Household name").fill("Bandra");
    await click(a, "Create household");
    await click(a, "Flat");
    await click(a, "New invite");
    await b.getByLabel("Invite code").fill(await a.locator("code").innerText());
    await click(b, "Join household");
    await expect(b.getByRole("heading", { name: "Bandra" })).toBeVisible();
    await a.reload();
    await click(a, "Bills");
    await expect(a).toHaveURL(/\/households\/[a-f0-9]{24}\/expenses$/);
    await a.getByText("Add expense", { exact: false }).click({ timeout: 4000 });
    await a.getByLabel("Description").fill("Milk");
    await a.getByLabel("Amount").fill("90");
    await click(a, "Save expense");
    await expect(a.getByText(/Milk ·/)).toBeVisible();
    await b.reload();
    await click(b, "Settle");
    await expect(b).toHaveURL(/\/households\/[a-f0-9]{24}\/settlements$/);
    await click(b, "Record payment");
    await expect(b.getByText(/does not transfer money/)).toBeVisible();
    await click(b, "I already paid");
    await expect(b.getByText(/pending/)).toBeVisible();
    await a.reload();
    await click(a, "Settle");
    await click(a, "Confirm");
    await click(a, "I received it");
    await expect(a.getByText("All settled")).toBeVisible();
    await click(a, "Chores");
    await a.getByLabel("Chore name").fill("Sweep");
    await a.getByLabel("Rotation").selectOption("7");
    await click(a, "Assign chore");
    await click(a, "Mark done");
    await expect(
      a
        .locator(".task")
        .filter({ hasText: "Sweep" })
        .getByText(/Ben · Weekly/),
    ).toBeVisible();
    await click(a, "Home");
    await click(a, "Hide dashboard amounts");
    await expect(a.getByText(/₹/)).toHaveCount(0);
    await click(a, "Show dashboard amounts");
    await expect(a.getByText("₹0.00", { exact: true })).toBeVisible();
    await a.screenshot({
      path: "test-results/home-" + width + colorScheme + ".png",
      fullPage: false,
    });
    expect(await a.evaluate(() => document.documentElement.scrollWidth)).toBe(
      width,
    );
    const result = await new AxeBuilder({ page: a }).analyze();
    for (const v of result.violations)
      console.log(v.nodes.map((n) => [n.target, n.failureSummary]));
    expect(result.violations.map((v) => v.id)).toEqual([]);
    await a.getByRole("link", { name: "SplitStay" }).click();
    await a.getByLabel("Household name").fill("Colaba");
    await click(a, "Create household");
    await click(a, "Flat");
    await click(a, "New invite");
    await expect(a.locator("code")).toBeVisible();
    await a.getByRole("link", { name: "SplitStay" }).click();
    await a.getByText(/Bandra/).click();
    await click(a, "Flat");
    await expect(a.locator("code")).toHaveCount(0);
    await a.getByText("Monthly spending & move-out statement").click();
    await expect(a.locator("meter")).toHaveAttribute("value", "9000");
    const download = a.waitForEvent("download");
    await a.getByText("Download expense CSV").click();
    expect((await download).suggestedFilename()).toBe("splitstay.csv");
    await a.emulateMedia({ media: "print" });
    await expect(a.locator("nav")).toBeHidden();
    await expect(a.getByText(/Move-out ·/)).toBeVisible();
    await click(b, "Log out");
    await expect(b.getByText("Register", { exact: true })).toBeVisible();
  });
