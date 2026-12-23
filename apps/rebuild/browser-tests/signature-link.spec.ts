import { expect, test } from "@playwright/test";

test("public signature links open without an account and reject unknown tokens", async ({
  page,
}) => {
  await page.goto("/sign/" + "0".repeat(64));
  await expect(
    page.getByRole("heading", { name: "Link nicht verfügbar" }),
  ).toBeVisible();
});
