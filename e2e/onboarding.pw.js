import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport: { width: 360, height: 800 } });

test("welcome lets guests try the split and sign in without losing a failed draft", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("₹300.00")).toBeVisible();
  await page.getByRole("button", { name: "Add a flatmate" }).click();
  await expect(page.getByText("₹225.00")).toBeVisible();
  await expect(page.getByText("4 people pay")).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: "Log in", exact: true }).first().click();
  await expect(
    page.getByRole("heading", { name: "Log in to SplitStay" }),
  ).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByLabel("Email").fill("unknown@example.org");
  const password = page.getByLabel("Password", { exact: true });
  await password.fill("example-only-password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Hide password" }).click();
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "Email or password is incorrect",
  );
  await expect(page.getByLabel("Email")).toHaveValue("unknown@example.org");
  await expect(password).toHaveValue("example-only-password");
  await page.evaluate(async () => {
    await Promise.race([
      Promise.allSettled(
        document
          .getAnimations({ subtree: true })
          .filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime))
          .map((a) => a.finished),
      ),
      new Promise((r) => setTimeout(r, 600)),
    ]);
  });
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("demo state examples can simulate a failed save and recovery", async ({
  page,
}) => {
  const { promise, resolve } = Promise.withResolvers();
  await page.route("**/api/demo/flatmates", async (route) => {
    if (route.request().method() === "GET") {
      await promise;
      return route.fulfill({ json: { people: ["Ananya", "Kabir"] } });
    }
    return route.continue();
  });
  await page.goto("/demo");
  await expect(page.getByRole("status", { name: "Loading demo flatmates" })).toBeVisible();
  resolve();
  await expect(page.locator("m3e-card.demo-person")).toHaveCount(2);
  await page.getByText("Preview app states", { exact: true }).click();
  await page.getByRole("combobox", { name: "Example state" }).click();
  await page.getByRole("option", { name: "Save failed", exact: true }).click();
  await expect(page.getByText(/Your draft is still here/)).toBeVisible();
  await page.getByRole("button", { name: "Retry example" }).click();
  await expect(
    page.getByText("Sunday groceries was added to the ledger."),
  ).toBeVisible();
});

test("gallery displays each M3E snackbar tone and can dismiss it", async ({
  page,
}) => {
  await page.goto("/design");
  for (const tone of ["Success", "Warning", "Error"]) {
    await page.getByRole("button", { name: tone + " snackbar" }).click();
    const notification = page.locator(
      'm3e-snackbar[data-tone="' + tone.toLowerCase() + '"]',
    );
    await expect(notification).toBeVisible();
    await notification
      .getByRole("button", { name: "Dismiss notification" })
      .click();
    await expect(notification).toBeHidden();
  }
});
