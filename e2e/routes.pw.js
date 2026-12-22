import { test, expect } from "@playwright/test";
test("public HTML and crawler endpoints expose only the homepage", async ({
  browser,
  baseURL,
  request,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  const response = await page.goto("/");
  expect(response.status()).toBe(200);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Share a home",
  );
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
    "href",
    baseURL,
  );
  await expect(page.locator("meta[name=robots]")).toHaveAttribute(
    "content",
    "index, follow",
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /SplitStay/,
  );
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  expect(await (await request.get("/robots.txt")).text()).toContain(
    baseURL + "/sitemap.xml",
  );
  const map = await (await request.get("/sitemap.xml")).text();
  expect(map.match(/<loc>.*?<\/loc>/g)).toEqual([
    "<loc>" + baseURL + "/</loc>",
  ]);
  for (const route of [
    "/login",
    "/register",
    "/demo",
    "/design",
    "/households",
    "/households/000000000000000000000000/expenses",
  ]) {
    const privateResponse = await page.goto(route);
    expect(privateResponse.headers()["x-robots-tag"]).toContain("noindex");
    await expect(page.locator("meta[name=robots]")).toHaveAttribute(
      "content",
      /noindex/,
    );
  }
  expect((await request.get("/missing-page")).status()).toBe(404);
  await page.close();
});
