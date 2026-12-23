import { test, expect } from "@playwright/test";

test.describe("Contact form", () => {
  test("renders all required fields", async ({ page }) => {
    await page.goto("/");
    await page.locator("#contact").scrollIntoViewIfNeeded();

    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="subject"]')).toBeVisible();
    await expect(page.locator('textarea[name="message"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test("honeypot field is hidden from users", async ({ page }) => {
    await page.goto("/");
    await page.locator("#contact").scrollIntoViewIfNeeded();

    const honeypot = page.locator('input[name="website"]');
    // The honeypot is visually off-screen and aria-hidden.
    await expect(honeypot).toBeAttached();
    await expect(honeypot).not.toBeInViewport();
  });

  test("shows validation errors for empty submission", async ({ page }) => {
    await page.goto("/");
    await page.locator("#contact").scrollIntoViewIfNeeded();

    await page.click('button[type="submit"]');

    await expect(
      page.locator('[role="alert"]').first(),
    ).toBeVisible();
  });

  test("shows validation error for invalid email", async ({ page }) => {
    await page.goto("/");
    await page.locator("#contact").scrollIntoViewIfNeeded();

    await page.fill('input[name="name"]', "Test User");
    await page.fill('input[name="email"]', "not-an-email");
    await page.fill('input[name="subject"]', "Test Subject");
    await page.fill('textarea[name="message"]', "Test message content");

    await page.click('button[type="submit"]');

    await expect(
      page.locator('[role="alert"]').first(),
    ).toBeVisible();
  });

  test("no unexpected console errors on contact form", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("/");
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    const unexpected = errors.filter(
      (e) => !e.includes("Failed to load resource") && !e.includes("net::ERR"),
    );
    expect(unexpected).toEqual([]);
  });
});
