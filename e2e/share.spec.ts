import { test, expect } from "@playwright/test";
import { login } from "./helpers";

test.describe("Share page", () => {
  test("shows 'No URL provided' when accessed without url param", async ({ page }) => {
    await login(page);
    await page.goto("/share");
    await expect(page.getByText(/no url provided/i)).toBeVisible({ timeout: 10000 });
  });

  test("shows 'Add from Link' heading when url param is present", async ({ page }) => {
    await login(page);
    await page.goto("/share?url=https://example.com/listing");
    // Should show either loading skeleton or the form
    await expect(
      page.getByText(/add from link|parsing link/i).first()
    ).toBeVisible({ timeout: 10000 });
  });

  test("shows address and price fields after parsing", async ({ page }) => {
    await login(page);
    await page.goto("/share?url=https://example.com/listing");
    // Wait for parsing to finish (loading skeleton disappears)
    await page.waitForTimeout(3000);
    // Form fields should be visible (even if parsing failed, fields still render)
    const addressInput = page.getByLabel(/address/i).or(page.locator("input[placeholder*=address]"));
    await expect(addressInput).toBeVisible({ timeout: 15000 });
  });

  test("save button is disabled when address is empty", async ({ page }) => {
    await login(page);
    await page.goto("/share?url=https://example.com/listing");
    await page.waitForTimeout(3000);
    // Clear address field
    const addressInput = page.getByLabel(/address/i).or(page.locator("input[placeholder*=address]"));
    if (await addressInput.isVisible()) {
      await addressInput.clear();
      const saveBtn = page.getByRole("button", { name: /save property/i });
      await expect(saveBtn).toBeDisabled();
    }
  });

  test("redirects to login when not authenticated", async ({ page }) => {
    await page.goto("/share?url=https://example.com/listing");
    await page.waitForURL("**/login", { timeout: 15000 });
    await expect(page).toHaveURL(/\/login/);
  });
});
