import { type Page, expect } from "@playwright/test";

// ─── Test credentials ─────────────────────────────────────────
// Set via E2E_USER_EMAIL / E2E_USER_PASSWORD env vars,
// or fall back to defaults for local dev.
export const TEST_USER = {
  email: process.env.E2E_USER_EMAIL || "e2e-test@homebound.test",
  password: process.env.E2E_USER_PASSWORD || "TestPass123!",
  name: process.env.E2E_USER_NAME || "E2E Tester",
};

export const TEST_USER_2 = {
  email: process.env.E2E_USER2_EMAIL || "e2e-partner@homebound.test",
  password: process.env.E2E_USER2_PASSWORD || "TestPass456!",
  name: process.env.E2E_USER2_NAME || "E2E Partner",
};

// ─── Auth helpers ─────────────────────────────────────────────

/** Log in with email + password and wait for redirect to /dashboard */
export async function login(page: Page, email?: string, password?: string) {
  await page.goto("/login");
  await page.waitForSelector("#email");
  await page.fill("#email", email || TEST_USER.email);
  await page.fill("#password", password || TEST_USER.password);
  await page.getByRole("button", { name: /sign in/i }).click();
  // Wait for auth redirect — either dashboard or family setup
  await page.waitForURL(/\/(dashboard|signup)/, { timeout: 15000 });
}

/** Sign up a new account and create a family */
export async function signupAndCreateFamily(
  page: Page,
  user = TEST_USER,
  familyName = "Test Family"
) {
  await page.goto("/signup");
  await page.waitForSelector("#displayName");
  await page.fill("#displayName", user.name);
  await page.fill("#signupEmail", user.email);
  await page.fill("#signupPassword", user.password);
  await page.getByRole("button", { name: /create account/i }).click();

  // Wait for family step
  await page.waitForSelector("text=Create Family", { timeout: 10000 });
  await page.getByRole("button", { name: /create family/i }).click();
  await page.waitForSelector("#familyName", { timeout: 5000 });
  await page.fill("#familyName", familyName);
  await page.getByRole("button", { name: /create/i }).click();

  // Should redirect to dashboard
  await page.waitForURL("**/dashboard", { timeout: 15000 });
}

// ─── Navigation helpers ───────────────────────────────────────

export async function navigateToTab(page: Page, tab: string) {
  await page.getByRole("link", { name: new RegExp(tab, "i") }).click();
  await page.waitForTimeout(500);
}

// ─── Assertion helpers ────────────────────────────────────────

/** Assert page has loaded (no loading spinner visible) */
export async function assertPageLoaded(page: Page) {
  await expect(page.locator(".animate-spin")).not.toBeVisible({ timeout: 10000 });
}

/** Wait for network to settle (no pending requests) */
export async function waitForNetworkIdle(page: Page) {
  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {
    // Network idle can time out on long-polling — acceptable
  });
}
