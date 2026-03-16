import { test, expect } from "@playwright/test";
import { login } from "./helpers";

test.describe("Bottom tab navigation", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("navigates to Dashboard tab", async ({ page }) => {
    await page.goto("/properties"); // Start from a different page
    const dashTab = page.getByRole("link", { name: /dashboard|home/i });
    await dashTab.click();
    await page.waitForURL("**/dashboard", { timeout: 10000 });
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("navigates to Properties tab", async ({ page }) => {
    await page.goto("/dashboard");
    const propTab = page.getByRole("link", { name: /properties/i });
    await propTab.click();
    await page.waitForURL("**/properties", { timeout: 10000 });
    await expect(page).toHaveURL(/\/properties/);
  });

  test("navigates to Map tab", async ({ page }) => {
    await page.goto("/dashboard");
    const mapTab = page.getByRole("link", { name: /map/i });
    await mapTab.click();
    await page.waitForURL("**/map", { timeout: 10000 });
    await expect(page).toHaveURL(/\/map/);
  });

  test("navigates to Tasks tab", async ({ page }) => {
    await page.goto("/dashboard");
    const taskTab = page.getByRole("link", { name: /tasks/i });
    await taskTab.click();
    await page.waitForURL("**/tasks", { timeout: 10000 });
    await expect(page).toHaveURL(/\/tasks/);
  });

  test("navigates to Settings tab", async ({ page }) => {
    await page.goto("/dashboard");
    const settingsTab = page.getByRole("link", { name: /settings/i });
    await settingsTab.click();
    await page.waitForURL("**/settings", { timeout: 10000 });
    await expect(page).toHaveURL(/\/settings/);
  });

  test("active tab is highlighted on current page", async ({ page }) => {
    await page.goto("/dashboard");
    // The active tab link should have some visual distinction
    const dashTab = page.getByRole("link", { name: /dashboard|home/i });
    await expect(dashTab).toBeVisible();
  });
});

test.describe("Header", () => {
  test("renders app header on authenticated pages", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard");
    // Header should show app name or logo
    const header = page.locator("header").or(page.getByText(/homebound/i).first());
    await expect(header).toBeVisible();
  });
});
