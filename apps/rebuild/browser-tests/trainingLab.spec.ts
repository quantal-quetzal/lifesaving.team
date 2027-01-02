import { test, expect } from "@playwright/test";
for (const width of [1440, 375]) {
  test("Öffentliche Trainingsplanung " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("websocket", (s) => {
      if (!s.url().startsWith("ws://127.0.0.1:4174/?token="))
        errors.push(s.url());
    });
    await page.setViewportSize({ width, height: 980 });
    await page.goto("/trainingsplanung");
    await expect(
      page.getByRole("heading", { name: "Trainingsplanung" }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(3);
    const friday = page.getByRole("article", { name: "Freitag" });
    await expect(friday).toContainText("2.150 m");
    await page.getByLabel("Ausbildungsetappe").selectOption("AST");
    const saturday = page.getByRole("article", { name: "Samstag" });
    await page.getByRole("button", { name: /^Woche 2,/ }).click();
    await expect(saturday).toContainText("12 × 15 m");
    await saturday
      .getByRole("button", { name: "Schnelligkeit", exact: true })
      .click();
    await expect(saturday).toContainText("12 × 15 m");
    await expect(saturday).not.toContainText("vom Block");
    await page.getByRole("button", { name: /^Woche 5,/ }).click();
    await saturday
      .getByRole("button", { name: "Schnelligkeitsausdauer" })
      .click();
    await saturday.getByText("Meterziel anpassen").click();
    await saturday.getByLabel("Manuelles Ziel").fill("3200");
    await expect(saturday).toContainText("8 × 50 m");
    await saturday.getByRole("button", { name: "Rechenweg" }).click();
    await expect(page.locator("#calculation")).toContainText("400 m");
    await saturday
      .getByRole("button", { name: "Schnelligkeitsausdauer" })
      .click();
    await friday
      .getByRole("button", { name: "Schnelligkeitsausdauer" })
      .click();
    await expect(friday).toContainText("BZ 7 von Samstag verschoben");
    await expect(saturday).toContainText("BZ 7 auf Freitag verschoben");
    await friday.getByLabel("Dauer").selectOption("90");
    await friday.getByText("Meterziel anpassen").click();
    await friday.getByLabel("Manuelles Ziel").fill("950");
    await expect(friday).toContainText("BZ 7 gegen BZ 8 getauscht mit Samstag");
    await expect(saturday).toContainText(
      "BZ 8 gegen BZ 7 getauscht mit Freitag",
    );
    await page.getByLabel(/^Wettkampf/).selectOption("5");
    await expect(saturday).not.toContainText("BZ 7");
    await page.getByLabel("Mesozyklus").selectOption("TRANSITION");
    await expect(friday).toContainText("Erholung ohne feste Hauptserie");
    await page.getByRole("button", { name: "Regelwerk", exact: true }).click();
    await expect(page.getByRole("table").first()).toBeVisible();
    await expect(page.locator("body")).toContainText("Schnelligkeitsausdauer");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page
      .getByRole("button", { name: "Fachliche Grundlagen", exact: true })
      .click();
    await expect(page.getByText("Saison und Zyklen")).toBeVisible();
    expect(errors).toEqual([]);
  });
}
