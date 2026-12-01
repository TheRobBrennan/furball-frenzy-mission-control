import { expect, test } from "@playwright/test";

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
