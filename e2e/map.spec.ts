import { test, expect } from "@playwright/test";
import { login } from "./helpers";

test.describe("Map page", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto("/map");
    await page.waitForLoadState("networkidle").catch(() => {});
  });

  test("renders page title", async ({ page }) => {
    await expect(page.getByText("Map").first()).toBeVisible();
  });

  test("renders status filter chips", async ({ page }) => {
    const filters = ["All", "New", "Visited", "Interested", "Offer", "Rejected"];
    for (const label of filters) {
      await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
    }
  });

  test("renders map container", async ({ page }) => {
    // Leaflet map renders a container with class leaflet-container
    await expect(
      page.locator(".leaflet-container").or(page.locator("[class*=map]"))
    ).toBeVisible({ timeout: 15000 });
  });

  test("filter chips are clickable", async ({ page }) => {
    const newChip = page.getByText("New", { exact: true }).first();
    await newChip.click();
    await page.waitForTimeout(300);
    // Page should still be on /map
    await expect(page).toHaveURL(/\/map/);
  });
});
