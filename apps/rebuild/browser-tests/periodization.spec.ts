import { expect, test } from "@playwright/test";
for (const width of [375, 768, 1440]) {
  test(`Saison periodisieren bei ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/browser-tests/fixtures/periodization.html");
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const check = async (step: string) => {
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: info.outputPath(step + ".png"),
        fullPage: true,
      });
    };
    await button("Hauptwettkampf 1 entfernen").click();
    await button("Periodisierung entfernen").click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Abbrechen" })
      .click();
    await expect(page.locator("output")).toBeEmpty();
    await button("Hauptwettkampf").click();
    await page.getByLabel("Datum").fill("2027-08-01");
    await button("Hauptwettkampf").click();
    await page.getByLabel("Datum").last().fill("2027-07-30");
    await button("Vorschau").click();
    await expect(page.getByRole("alert")).toContainText("Kalenderwoche");
    await page.getByLabel("Datum").last().fill("2027-10-10");
    await page.getByText("Saisonprofil (optional)").click();
    await page.getByRole("combobox", { name: "Trainingsetappe" }).click();
    await page.getByRole("option", { name: "Aufbautraining" }).click();
    await check("setup");
    await button("Vorschau").press("Enter");
    await expect(page.getByLabel("Planungsfeedback")).toContainText(
      "Zusätzliches Highlight empfohlen ·",
    );
    const macro = page.getByRole("button", { name: /^Makro 2,/ });
    await macro.press("Space");
    await expect(macro).toHaveAttribute("aria-pressed", "true");
    await check("review");
    await button("Eingaben anpassen").click();
    await expect(page.getByLabel("Datum").first()).toHaveValue("2027-08-01");
    await button("Vorschau").click();
    await button("Saison übernehmen").click();
    await expect(page.getByRole("alertdialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("output")).toBeEmpty();
    await button("Saison übernehmen").click();
    await button("Planung ersetzen").click();
    await expect(page.locator("output")).toContainText(
      '"replaceExisting":true',
    );
    expect(JSON.parse(await page.locator("output").innerText())).toMatchObject({
      expectedUpdatedAt: 1,
      trainingStage: "ABT",
      highlights: [
        { title: "", date: "2027-08-01" },
        { title: "", date: "2027-10-10" },
      ],
    });
    await page.getByRole("button", { name: /Makrozyklus 1/ }).press("Enter");
    await button("Hauptwettkampf 1 entfernen").click();
    await button("Periodisierung entfernen").click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Periodisierung entfernen" })
      .click();
    await expect(page.locator("output")).not.toContainText('"highlights"');
    await expect(
      page.getByRole("button", { name: /Makrozyklus 1/ }),
    ).toBeVisible();
  });
}
