import { expect, test } from "@playwright/test";

test("a returning visitor hears what is new and can open the page", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("ff-promo-seen", "1");
    if (!sessionStorage.getItem("news-set")) {
      localStorage.setItem("furball-news-seen", "2026-11-01-old");
      localStorage.setItem("furball-last-visit", String(Date.now() - 2 * 86400000));
      sessionStorage.setItem("news-set", "1");
    }
  });
  await page.goto("/missions");
  const card = page.getByRole("complementary", { name: "Welcome back" });
  await expect(card).toBeInViewport();
  await card.getByRole("link", { name: "See what's new" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "What's new" })).toBeVisible();
  await expect(card).toHaveCount(0);
});

test("the version address answers with the version and the news", async ({ request }) => {
  const response = await request.get("/api/version");
  expect(response.headers()["cache-control"]).toBe("no-store");
  const body = await response.json();
  expect(body.version).toMatch(/^\d+\.\d+\.\d+$/);
  expect(body.releases.length).toBeGreaterThan(0);
});
