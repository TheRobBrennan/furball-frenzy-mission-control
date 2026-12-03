import { expect, test } from "@playwright/test";

test("a fresh browser sees the elephant welcome until it is dismissed", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("ff-promo-seen", "1"));
  await page.goto("/");

  const welcome = page.getByRole("complementary", { name: "Welcome back" });
  await expect(welcome).toBeVisible();
  await expect(welcome).toContainText("Cześć, friend! New since your last visit:");
  await welcome.getByRole("button", { name: "Later" }).click();
  await expect(welcome).toBeHidden();
});

test("a returning visitor sees short summaries since their last visit", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("furball-news-seen", "2026-12-02-last-seen-release-news");
    sessionStorage.setItem("ff-promo-seen", "1");
  });
  await page.goto("/");

  const welcome = page.getByRole("complementary", { name: "Welcome back" });
  await expect(welcome.getByRole("img", { name: "The Polish elephants riding their lunar rover" })).toBeVisible();
  await expect(welcome).toContainText("Cześć, friend! New since your last visit:");
  await expect(welcome).toContainText("Love, the Polish elephants 🐘🐘");
  await expect(welcome).toContainText("Shared links now show a wide portrait of the Polish elephants and their lunar rover.");
  await expect(welcome).toContainText("A rover portrait for link previews");
  await expect(welcome).toContainText("The elephants take their rover for a spin");
  await expect(welcome).toContainText("What's new returns to Mission Control");
  await expect(welcome.getByText("and 1 more")).toBeVisible();

  await welcome.getByRole("link", { name: "See what's new" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "What's new" })).toBeVisible();
  await expect(page.getByRole("main").getByText("Shared links now show a wide portrait", { exact: false })).toBeVisible();
});

test("the return summary fits phone, tablet, and desktop widths", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("furball-news-seen", "2026-12-02-last-seen-release-news");
    sessionStorage.setItem("ff-promo-seen", "1");
  });
  await page.goto("/");
  const welcome = page.getByRole("complementary", { name: "Welcome back" });
  await expect(welcome).toBeVisible();

  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 640 });
    if (width <= 375) await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
    const layout = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      banner: document.querySelector('[aria-label="Welcome back"]')?.getBoundingClientRect().toJSON(),
    }));
    expect(layout.documentWidth).toBeLessThanOrEqual(width);
    expect(layout.banner?.x).toBeGreaterThanOrEqual(0);
    expect((layout.banner?.x ?? 0) + (layout.banner?.width ?? 0)).toBeLessThanOrEqual(layout.viewportWidth);
    expect(layout.banner?.y).toBeGreaterThanOrEqual(0);
  }
});

test("an open tab is offered a new version, with a way to What's new", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("ff-promo-seen", "1"));
  await page.route("**/api/version", (route) =>
    route.fulfill({ json: { version: "999.0.0", releases: [{ id: "next", date: "2099-01-01", title: "Something newer" }] } }),
  );
  await page.goto("/missions");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  const card = page.getByRole("status").filter({ hasText: "A new version is available" });
  await expect(card).toBeInViewport();
  await card.getByRole("link", { name: "What's new" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "What's new" })).toBeVisible();
});

test("the version address answers with the version and the news", async ({ request }) => {
  const response = await request.get("/api/version");
  expect(response.headers()["cache-control"]).toBe("no-store");
  const body = await response.json();
  expect(body.version).toMatch(/^\d+\.\d+\.\d+$/);
  expect(body.releases.length).toBeGreaterThan(0);
});
