import { test, expect } from "@playwright/test";
import { signIn, requireEnv } from "./helpers";

test("user can start an interview and answer a question", async ({ page }) => {
  await signIn(page, requireEnv("E2E_EMAIL"), requireEnv("E2E_PASSWORD"));
  await page.goto("/interviews");
  await page.getByLabel(/role/i).first().fill("Frontend engineer");
  await page.getByRole("button", { name: /start session/i }).click();
  await expect(page.getByRole("heading", { name: /Q1\./i })).toBeVisible({ timeout: 30_000 });
  await page.getByPlaceholder(/type your answer/i).first().fill("I would use React with TanStack Router.");
  await page.getByRole("button", { name: /submit/i }).first().click();
  await expect(page.getByText(/\d+\/100/).first()).toBeVisible({ timeout: 30_000 });
});