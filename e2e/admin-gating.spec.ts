import { test, expect } from "@playwright/test";
import { signIn, requireEnv } from "./helpers";

test("non-admin cannot access /admin", async ({ page }) => {
  await signIn(page, requireEnv("E2E_EMAIL"), requireEnv("E2E_PASSWORD"));
  await page.goto("/admin");
  await expect(page.getByText(/not authorized|forbidden|admins? only/i)).toBeVisible();
});

test("admin can access /admin", async ({ page }) => {
  await signIn(page, requireEnv("E2E_ADMIN_EMAIL"), requireEnv("E2E_ADMIN_PASSWORD"));
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: /admin/i })).toBeVisible();
});