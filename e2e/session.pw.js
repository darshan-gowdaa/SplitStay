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
  baseURL,
}) => {
  const account = await page.request.post("/api/auth/register", {
    headers: { origin: baseURL, "x-splitstay": "1" },
    data: { name: "Fixture", email: `fixture-${crypto.randomUUID()}@example.org`, password: "LongPassword123" },
  });
  await expect(account).toBeOK();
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

test("household routes require a session and first-time preferences are shown once", async ({ page, context, baseURL }) => {
  const email = `new-${crypto.randomUUID()}@example.org`;
  const password = "LongPassword123";
  await page.goto("/");
  await expect(page.getByRole("link", { name: "My households" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/darshan-gowdaa");
  await expect(page.getByRole("link", { name: "Website" })).toHaveAttribute("href", "https://www.darshan-gowdaa.tech/");
  for (const url of ["/households", "/households/0123456789abcdef01234567/expenses", "/onboarding"]) {
    await page.goto(url);
    await expect(page).toHaveURL(/\/login$/);
  }
  await context.addCookies([{ name: "session", value: "invalid-session", url: baseURL }]);
  await page.goto("/households");
  await expect(page).toHaveURL(/\/login$/);
  await context.clearCookies();
  await page.goto("/register");
  await page.getByLabel("Name").fill("New member");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Register", exact: true }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.locator("m3e-theme")).toHaveAttribute("data-mode", "light");
  await expect(page.getByRole("combobox", { name: "Material colour style" })).toContainText(/rainbow/i);
  await page.getByRole("radiogroup", { name: "Motion" }).getByRole("radio", { name: "Off", exact: true }).click();
  await page.getByRole("button", { name: "Continue to households" }).click();
  await expect(page).toHaveURL(/\/households$/);
  await expect(page.locator("m3e-theme")).toHaveAttribute("data-motion", "off");
  const otherTab = await context.newPage();
  await otherTab.goto("/households");
  await expect(otherTab.getByRole("heading", { name: "Hi, New member" })).toBeVisible();
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(otherTab).toHaveURL(/\/login$/);
  await otherTab.close();
  await page.goBack();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Hi, New member" })).toHaveCount(0);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/households$/);
  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/households$/);
});
