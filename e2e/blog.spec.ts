import { test, expect } from "@playwright/test";

test("blog listing page loads", async ({ page }) => {
  const response = await page.goto("/blog");
  expect(response?.ok()).toBe(true);
});

test("missing slug renders 404", async ({ page }) => {
  await page.goto("/blog/this-slug-does-not-exist");
  await expect(page.locator("h2")).toContainText("Not Found");
});

test("admin blog redirects non-admin to login", async ({ page }) => {
  await page.goto("/admin/blog");
  await expect(page).toHaveURL(/\/login/);
});