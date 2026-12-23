import { test, expect } from "@playwright/test";

test("home page loads", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
  await expect(page.locator("h1").first()).toBeVisible();
});

test("admin redirects non-admin to login", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login/);
});

test("404 page renders for unknown route", async ({ page }) => {
  await page.goto("/this-route-does-not-exist");
  await expect(page.locator("h2")).toContainText("Not Found");
  await expect(page.locator('a[href="/"]')).toBeVisible();
});

test("no unexpected console errors on home page", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // Filter known environment-related messages
  const unexpected = errors.filter(
    (e) => !e.includes("Failed to load resource") && !e.includes("net::ERR"),
  );
  expect(unexpected).toEqual([]);
});

test("navigation links point to valid sections", async ({ page }) => {
  await page.goto("/");
  const navLinks = page.locator('nav a[href^="#"]');
  const count = await navLinks.count();
  expect(count).toBeGreaterThan(0);

  // Verify each anchor target exists on the page
  for (let i = 0; i < count; i++) {
    const href = await navLinks.nth(i).getAttribute("href");
    if (href && href !== "#") {
      const target = page.locator(href);
      await expect(target).toBeAttached();
    }
  }
});

test("theme toggle changes theme", async ({ page }) => {
  await page.goto("/");
  const toggle = page.locator('button[aria-label*="theme"], button[aria-label*="Theme"]').first();
  await expect(toggle).toBeVisible();

  const before = await page.evaluate(() =>
    document.documentElement.classList.contains("dark"),
  );
  await toggle.click();
  await page.waitForTimeout(100);
  const after = await page.evaluate(() =>
    document.documentElement.classList.contains("dark"),
  );
  expect(after).not.toBe(before);
});

test("projects section renders", async ({ page }) => {
  await page.goto("/");
  const projectsSection = page.locator("#projects");
  await projectsSection.scrollIntoViewIfNeeded();
  await expect(projectsSection).toBeVisible();
});
