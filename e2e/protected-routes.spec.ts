import { test, expect } from "@playwright/test";

const PROTECTED = ["/dashboard", "/interviews", "/coding", "/resumes", "/analytics", "/profile", "/admin"];

for (const path of PROTECTED) {
  test(`redirects unauthenticated visitor from ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/\/(auth|login)/);
  });
}