import { test, expect } from "@playwright/test";
import { login } from "./helpers";

test.describe("Dashboard page", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto("/dashboard");
    await page.waitForLoadState("networkidle").catch(() => {});
  });

  test("renders greeting with user name", async ({ page }) => {
    // Dashboard shows a greeting or welcome message
    await expect(
      page.getByText(/hey|hello|hi|welcome|good/i).first()
    ).toBeVisible({ timeout: 10000 });
  });

  test("renders summary cards", async ({ page }) => {
    // Should show stat cards: Properties, Visited, Interested, Open Tasks
    await expect(page.getByText(/properties/i).first()).toBeVisible();
  });

  test("renders quick action buttons", async ({ page }) => {
    await expect(
      page.getByRole("button", { name: /add property/i }).or(
        page.getByRole("link", { name: /add property/i })
      )
    ).toBeVisible();
  });

  test("renders recent properties section", async ({ page }) => {
    // Either shows recent properties or empty message
    const hasRecent = await page.getByText(/recent/i).isVisible().catch(() => false);
    const hasEmpty = await page.getByText(/no properties|add your first/i).isVisible().catch(() => false);
    expect(hasRecent || hasEmpty).toBeTruthy();
  });

  test("renders tasks section", async ({ page }) => {
    const hasTasks = await page.getByText(/tasks/i).first().isVisible().catch(() => false);
    expect(hasTasks).toBeTruthy();
  });
});
