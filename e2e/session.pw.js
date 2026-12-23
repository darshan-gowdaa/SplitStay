import { test, expect } from "@playwright/test";

test("a server without demo accounts offers working sign-in links", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator('a[href="/demo"]')).toHaveCount(0);
  await page.goto("/demo");
  await expect(
    page.getByRole("heading", { name: "Demo unavailable" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Log in with an account" }).click();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.locator('a[href="/demo"]')).toHaveCount(0);
});

test("switching demo accounts clears the previous identity before opening a household", async ({
  page,
}) => {
  const id = "0123456789abcdef01234567";
  let name;
  let release;
  const pending = new Promise((resolve) => {
    release = resolve;
  });
  await page.route("**/api/demo/flatmates", (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({ json: { people: ["Asha", "Ben"] } });
    name = route.request().postDataJSON().name;
    return route.fulfill({ json: { id } });
  });
  await page.route("**/api/auth/session", async (route) => {
    if (name === "Ben") await pending;
    await route.fulfill({ json: { id: name, name, flats: [] } });
  });
  await page.route("**/api/households/" + id + "?*", (route) =>
    route.fulfill({ status: 404, json: { error: "Flat unavailable" } }),
  );
  await page.goto("/demo");
  await page.getByText("Asha", { exact: true }).click();
  await expect(page.locator(".switcher")).toHaveAccessibleName("Asha");
  await expect(page.locator('.banner-wrap[role="alert"]')).toContainText(
    "Flat unavailable",
  );
  await page.goBack();
  await page.getByText("Ben", { exact: true }).click();
  await expect(page).toHaveURL("/households/" + id);
  await expect(page.getByText("Asha", { exact: true })).toHaveCount(0);
  release();
  await expect(page.locator(".switcher")).toHaveAccessibleName("Ben");
});
