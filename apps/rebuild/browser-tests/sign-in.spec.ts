import { expect, test } from "@playwright/test";

test("renders the magic-link sign-in flow and supports keyboard form entry", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Anmelden" })).toBeVisible();

  const email = page.getByRole("textbox", { name: "E-Mail-Adresse" });
  await expect(email).toHaveAttribute("type", "email");
  await expect(email).toHaveAttribute("required", "");

  await page.keyboard.press("Tab");
  await expect(email).toBeFocused();
  await email.fill("not-an-email");
  expect(await email.evaluate((element: HTMLInputElement) => element.checkValidity())).toBe(false);
  await email.fill("felix@example.org");
  expect(await email.evaluate((element: HTMLInputElement) => element.checkValidity())).toBe(true);

  expect(pageErrors).toEqual([]);
});
