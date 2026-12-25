import { expect, test } from "@playwright/test";

test("deep links preserve Kader and Trainingsgruppen year state through sign-in", async ({
  page,
}) => {
  await page.goto("/squads?year=2027", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/\/squads\?year=2027$/);
  await expect(page.getByRole("heading", { name: "Anmelden" })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => sessionStorage.getItem("workspaceReturnPath")),
    )
    .toBe("/squads?year=2027");

  await page.goto("/training/gruppen-id?year=2028&plan=plan-id");
  await expect(page).toHaveURL(
    /\/training\/gruppen-id\?year=2028&plan=plan-id$/,
  );
  await expect
    .poll(() =>
      page.evaluate(() => sessionStorage.getItem("workspaceReturnPath")),
    )
    .toBe("/training/gruppen-id?year=2028&plan=plan-id");

  await page.goto(
    "/training/gruppen-id?year=2028&wizard=periodization&wizardStep=review",
  );
  await expect(page).toHaveURL(
    /\/training\/gruppen-id\?year=2028&wizard=periodization&wizardStep=review$/,
  );
  await expect
    .poll(() =>
      page.evaluate(() => sessionStorage.getItem("workspaceReturnPath")),
    )
    .toBe(
      "/training/gruppen-id?year=2028&wizard=periodization&wizardStep=review",
    );
});
