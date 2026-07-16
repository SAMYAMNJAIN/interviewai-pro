import { test, expect } from "@playwright/test";
import { signIn, requireEnv } from "./helpers";

test("user can upload a resume and receive an ATS score", async ({ page }) => {
  await signIn(page, requireEnv("E2E_EMAIL"), requireEnv("E2E_PASSWORD"));
  await page.goto("/resumes");
  await page.setInputFiles('input[type="file"]', {
    name: "resume.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Ada Lovelace\nSenior frontend engineer\nReact, TypeScript, TanStack"),
  });
  await page.getByLabel(/target role/i).fill("Senior frontend engineer");
  await page.getByRole("button", { name: /upload/i }).click();
  await expect(page.getByText(/ATS score/i).first()).toBeVisible({ timeout: 30_000 });
});