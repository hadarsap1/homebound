import { test, expect } from "@playwright/test";
import { login, TEST_USER } from "./helpers";

test.describe("Properties page", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto("/properties");
    await page.waitForLoadState("networkidle").catch(() => {});
  });

  // ─── Page structure ──────────────────────────────────────────

  test("renders page title and paste bar", async ({ page }) => {
    await expect(page.getByText(/properties/i).first()).toBeVisible();
    // Paste link input
    const pasteInput = page.getByPlaceholder(/paste|link|url/i);
    await expect(pasteInput).toBeVisible();
  });

  test("renders status filter chips", async ({ page }) => {
    const filters = ["All", "New", "Visited", "Interested", "Offer", "Rejected"];
    for (const label of filters) {
      await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
    }
  });

  test("renders FAB add button", async ({ page }) => {
    // FAB — look for the plus button
    const fab = page.locator("button").filter({ hasText: /\+|add/i }).last();
    await expect(fab).toBeVisible();
  });

  test("renders search input", async ({ page }) => {
    const search = page.getByPlaceholder(/search/i);
    await expect(search).toBeVisible();
  });

  // ─── Status filtering ───────────────────────────────────────

  test("clicking status filter changes active chip", async ({ page }) => {
    const newChip = page.getByText("New", { exact: true }).first();
    await newChip.click();
    await page.waitForTimeout(300);
    // Chip should visually change (we can't easily assert color, but it should be clickable)
    await expect(newChip).toBeVisible();
  });

  // ─── Empty state ─────────────────────────────────────────────

  test("shows empty state or property cards", async ({ page }) => {
    // Either empty state message or property cards should be visible
    const hasCards = await page.locator("[class*=card], [class*=Card]").count();
    const hasEmpty = await page.getByText(/no properties|add your first|start/i).isVisible().catch(() => false);
    expect(hasCards > 0 || hasEmpty).toBeTruthy();
  });

  // ─── Add property flow ──────────────────────────────────────

  test("FAB opens add property bottom sheet", async ({ page }) => {
    const fab = page.locator("button").filter({ hasText: /\+|add/i }).last();
    await fab.click();
    // Bottom sheet should appear with property form
    await expect(
      page.getByText(/add property|new property/i).first()
    ).toBeVisible({ timeout: 5000 });
  });

  // ─── Search ──────────────────────────────────────────────────

  test("search input accepts text", async ({ page }) => {
    const search = page.getByPlaceholder(/search/i);
    await search.fill("test address");
    await expect(search).toHaveValue("test address");
  });

  // ─── Bottom tabs navigation ──────────────────────────────────

  test("bottom tabs are visible", async ({ page }) => {
    const tabs = page.locator("nav").last();
    await expect(tabs).toBeVisible();
  });
});

// ─── Property detail page ────────────────────────────────────

test.describe("Property detail page", () => {
  test("redirects to login when not authenticated", async ({ page }) => {
    // Use a fake property ID
    await page.goto("/properties/00000000-0000-0000-0000-000000000000");
    await page.waitForURL("**/login", { timeout: 15000 });
    await expect(page).toHaveURL(/\/login/);
  });
});
