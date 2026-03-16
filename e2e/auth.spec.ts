import { test, expect } from "@playwright/test";

// ─── Login page ──────────────────────────────────────────────

test.describe("Login page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("renders email and password inputs", async ({ page }) => {
    await expect(page.locator("#email")).toBeVisible();
    await expect(page.locator("#password")).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("shows link to signup", async ({ page }) => {
    const signupLink = page.getByRole("link", { name: /sign up|create account/i });
    await expect(signupLink).toBeVisible();
  });

  test("shows error for empty submission", async ({ page }) => {
    await page.getByRole("button", { name: /sign in/i }).click();
    // HTML5 validation or custom error should prevent empty submission
    const emailInput = page.locator("#email");
    const isInvalid =
      (await emailInput.evaluate((el: HTMLInputElement) => !el.validity.valid)) ||
      (await page.locator("text=/error|invalid|required/i").isVisible().catch(() => false));
    expect(isInvalid).toBeTruthy();
  });

  test("shows error for wrong credentials", async ({ page }) => {
    await page.fill("#email", "nonexistent@test.com");
    await page.fill("#password", "WrongPassword123!");
    await page.getByRole("button", { name: /sign in/i }).click();
    // Wait for error message
    await expect(
      page.locator("text=/invalid|error|incorrect|not found/i")
    ).toBeVisible({ timeout: 10000 });
  });

  test("navigates to signup page", async ({ page }) => {
    await page.getByRole("link", { name: /sign up|create account/i }).click();
    await expect(page).toHaveURL(/\/signup/);
  });
});

// ─── Signup page ─────────────────────────────────────────────

test.describe("Signup page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/signup");
  });

  test("renders signup form fields", async ({ page }) => {
    await expect(page.locator("#displayName")).toBeVisible();
    await expect(page.locator("#signupEmail")).toBeVisible();
    await expect(page.locator("#signupPassword")).toBeVisible();
    await expect(page.getByRole("button", { name: /create account/i })).toBeVisible();
  });

  test("shows link back to login", async ({ page }) => {
    const loginLink = page.getByRole("link", { name: /sign in|log in/i });
    await expect(loginLink).toBeVisible();
  });

  test("validates required fields", async ({ page }) => {
    // Try submitting with empty fields
    await page.getByRole("button", { name: /create account/i }).click();
    // Should show validation — either HTML5 or custom error
    const nameInput = page.locator("#displayName");
    const isInvalid =
      (await nameInput.evaluate((el: HTMLInputElement) => !el.validity.valid)) ||
      (await page.locator("text=/error|required/i").isVisible().catch(() => false));
    expect(isInvalid).toBeTruthy();
  });

  test("shows password requirements hint", async ({ page }) => {
    await page.fill("#signupPassword", "123");
    await page.getByRole("button", { name: /create account/i }).click();
    // Should not proceed with weak password
    await expect(page).toHaveURL(/\/signup/);
  });
});

// ─── Auth guard ──────────────────────────────────────────────

test.describe("Auth guard", () => {
  test("redirects unauthenticated user from /dashboard to /login", async ({ page }) => {
    await page.goto("/dashboard");
    // AuthGuard should redirect to /login
    await page.waitForURL("**/login", { timeout: 15000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test("redirects unauthenticated user from /properties to /login", async ({ page }) => {
    await page.goto("/properties");
    await page.waitForURL("**/login", { timeout: 15000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test("redirects unauthenticated user from /tasks to /login", async ({ page }) => {
    await page.goto("/tasks");
    await page.waitForURL("**/login", { timeout: 15000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test("redirects unauthenticated user from /settings to /login", async ({ page }) => {
    await page.goto("/settings");
    await page.waitForURL("**/login", { timeout: 15000 });
    await expect(page).toHaveURL(/\/login/);
  });
});
