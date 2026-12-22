import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [360, 1280])
  test("shared flat " + width, async ({ browser, baseURL }) => {
    async function register(name) {
      const context = await browser.newContext({
        baseURL,
        viewport: { width, height: 850 },
        colorScheme: width === 360 ? "dark" : "light",
      });
      const p = await context.newPage();
      p.on("pageerror", (e) => console.log(e.message));
      await p.goto("/");
      await p.getByLabel("Name").fill(name, { timeout: 5000 });
      await p.getByLabel("Email").fill(name + Date.now() + "@example.org");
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
    await a.getByText("Add expense", { exact: false }).click({ timeout: 4000 });
    await a.getByLabel("Description").fill("Milk");
    await a.getByLabel("Amount").fill("90");
    await click(a, "Save expense");
    await expect(a.getByText(/Milk ·/)).toBeVisible();
    await b.reload();
    await click(b, "Settle");
    await click(b, "Record payment");
    await expect(b.getByText(/pending/)).toBeVisible();
    await a.reload();
    await click(a, "Settle");
    await click(a, "Confirm");
    await expect(a.getByText("All settled")).toBeVisible();
    await click(a, "Chores");
    await a.getByLabel("Chore name").fill("Sweep");
    await a.getByLabel("Rotation").selectOption("7");
    await click(a, "Assign chore");
    await click(a, "Mark done");
    await expect(a.getByText(/Sweep · Ben/)).toBeVisible();
    await click(a, "Home");
    await a.screenshot({ path: "docs/home-" + width + ".png", fullPage: false });
    expect(await a.evaluate(() => document.documentElement.scrollWidth)).toBe(
      width,
    );
    const result = await new AxeBuilder({ page: a }).analyze();
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
