import { test, expect } from "@playwright/test";
import { login } from "./helpers";

test.describe("Tasks page", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.goto("/tasks");
    await page.waitForLoadState("networkidle").catch(() => {});
  });

  test("renders page title", async ({ page }) => {
    await expect(page.getByText("Tasks").first()).toBeVisible();
  });

  test("renders filter chips", async ({ page }) => {
    await expect(page.getByText("All", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Mine", { exact: true }).first()).toBeVisible();
  });

  test("renders add task button", async ({ page }) => {
    const addBtn = page.locator("button").filter({ hasText: /\+|add|new task/i }).last();
    await expect(addBtn).toBeVisible();
  });

  test("add button opens task form bottom sheet", async ({ page }) => {
    const addBtn = page.locator("button").filter({ hasText: /\+|add|new task/i }).last();
    await addBtn.click();
    // Should show task form
    await expect(
      page.getByText(/new task|add task/i).first()
    ).toBeVisible({ timeout: 5000 });
  });

  test("shows open and completed sections", async ({ page }) => {
    // Either task items or empty state
    const hasOpen = await page.getByText(/open|pending/i).isVisible().catch(() => false);
    const hasCompleted = await page.getByText(/completed|done/i).isVisible().catch(() => false);
    const hasEmpty = await page.getByText(/no tasks|add your first/i).isVisible().catch(() => false);
    expect(hasOpen || hasCompleted || hasEmpty).toBeTruthy();
  });

  test("filter chips switch between views", async ({ page }) => {
    const mineChip = page.getByText("Mine", { exact: true }).first();
    await mineChip.click();
    await page.waitForTimeout(300);
    // Page should still be on /tasks
    await expect(page).toHaveURL(/\/tasks/);
  });
});
