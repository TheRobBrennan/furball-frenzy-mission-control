import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/missions",
  "/missions/lunar-south-pole",
  "/missions/parade/thanksgiving-2026",
  "/demo",
  "/thanks",
  "/privacy",
  "/terms",
  "/whats-new",
];

test("all site pages share the site navigation and version footer", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });

  for (const path of pages) {
    await page.goto(path);
    const header = page.getByRole("banner");
    await expect(header, `${path} has the shared header`).toBeVisible();
    await expect(header.getByRole("link", { name: "What's new" }), `${path} links to What’s new in the header`).toBeVisible();
    await expect(page.getByRole("contentinfo"), `${path} has the shared footer`).toBeVisible();
    await expect(page.getByTestId("version-line"), `${path} shows the version line`).toBeVisible();
  }
});

test("the cover, Missions, and What’s new tabs share one width on home and inner pages", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });

  for (const path of ["/", "/whats-new"]) {
    await page.goto(path);
    const widths = await Promise.all(
      ["Cover", "Missions", "What's new"].map(async (name) => {
        const box = await page.getByRole("navigation", { name: "Mission menu" }).getByRole("link", { name }).boundingBox();
        return box?.width ?? 0;
      }),
    );
    expect(Math.max(...widths) - Math.min(...widths), `${path} tabs have matching widths`).toBeLessThanOrEqual(1);
  }
});

test("What's new keeps the shared header and footer within phone and tablet widths", async ({ page }) => {
  await page.goto("/whats-new");

  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth).toBeLessThanOrEqual(width);
  }
});

test("footer links remain clickable with the release notice present", async ({ page }) => {
  await page.route("**/api/version", (route) => route.fulfill({ json: { version: "99.0.0", releases: [] } }));
  await page.goto("/whats-new");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  const notice = page.getByRole("status");
  await expect(notice).toContainText("A new version is available");

  const privacy = page.getByRole("contentinfo").getByRole("link", { name: "Privacy policy" });
  await privacy.scrollIntoViewIfNeeded();
  await privacy.click();
  await expect(page).toHaveURL(/\/privacy$/);

  const terms = page.getByRole("contentinfo").getByRole("link", { name: "Terms of use" });
  await terms.scrollIntoViewIfNeeded();
  await terms.click();
  await expect(page).toHaveURL(/\/terms$/);
});

test("the main page welcomes returning visitors with the elephants and missed releases", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("furball-news-seen", "2026-12-02-last-seen-release-news"));
  await page.goto("/");

  const welcome = page.getByRole("complementary", { name: "Welcome back" });
  await expect(welcome).toBeVisible();
  await expect(welcome).toContainText("Cześć, friend! New since your last visit:");
  await expect(welcome.getByRole("img", { name: "The Polish elephants riding their lunar rover" })).toBeVisible();
  await expect(welcome).toContainText("A rover portrait for link previews");
  await expect(welcome).toContainText("Love, the Polish elephants 🐘🐘");
});
