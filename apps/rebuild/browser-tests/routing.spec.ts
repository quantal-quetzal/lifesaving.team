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

for (const width of [375, 768, 1440]) {
  test("Passwort und Link bei " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/login");
    const email = page.getByLabel("E-Mail-Adresse");
    await email.fill("test@example.org");
    await page.getByText("Mit Passwort anmelden").click();
    await expect(
      page.locator('[autocomplete="current-password"]'),
    ).toBeVisible();
    await expect(email).toHaveValue("test@example.org");
    await page.screenshot({ path: info.outputPath("login.png") });
    await page.getByText("Passwort setzen oder vergessen?").click();
    await expect(page.getByText("Passwortlink senden")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByText("Mit Anmeldelink anmelden").click();
    await expect(page.getByText("Anmeldelink senden")).toBeVisible();
    await page.goto("/password?code=invalid");
    await expect(page.getByRole("alert")).toBeVisible();
  });
}
