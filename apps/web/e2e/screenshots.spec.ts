import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { readFileSync } from "node:fs";
import path from "node:path";

const configPath = path.resolve(process.cwd(), "../../scripts/pr-screenshots/shots.json");
const { screens } = JSON.parse(readFileSync(configPath, "utf8")) as {
  screens: Array<{ name: string; path: string; viewport: { width: number; height: number }; waitFor: string; delayMs?: number; beforeWaitFor?: string; localStorage?: Record<string, string>; sessionStorage?: Record<string, string> }>;
};
const selected = new Set((process.env.PR_SHOTS_NAMES ?? "").split(",").filter(Boolean));
const label = process.env.PR_SHOTS_LABEL ?? "after";
const output = process.env.PR_SHOTS_OUT ?? path.resolve(process.cwd(), "pr-shots");

for (const screen of screens.filter(({ name }) => selected.has(name))) {
  test(`capture ${screen.name}`, async ({ page }) => {
    await page.setViewportSize(screen.viewport);
    if (screen.localStorage) {
      await page.addInitScript((values) => {
        for (const [key, value] of Object.entries(values)) window.localStorage.setItem(key, value);
      }, screen.localStorage);
    }
    if (screen.sessionStorage) {
      await page.addInitScript((values) => {
        for (const [key, value] of Object.entries(values)) window.sessionStorage.setItem(key, value);
      }, screen.sessionStorage);
    }
    await page.goto(screen.path);
    const expected = label === "before" && screen.beforeWaitFor ? screen.beforeWaitFor : screen.waitFor;
    await expect(page.locator(expected)).toBeVisible();
    await page.waitForTimeout(500 + (screen.delayMs ?? 0));
    await mkdir(output, { recursive: true });
    await page.screenshot({ path: path.join(output, `${label}-${screen.name}.png`), fullPage: true });
  });
}
