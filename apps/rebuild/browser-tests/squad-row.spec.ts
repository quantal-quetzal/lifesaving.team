import { expect, test } from "@playwright/test";

test("Kaderzeile zeigt Status und ordnet Menü vor PDF ein", async ({
  page,
}) => {
  await page.goto("/browser-tests/fixtures/squad-row.html");
  await expect(page.getByRole("row", { name: /Felix Gehring/ })).toBeVisible();
  await expect(page.getByText("3/6 vollständig")).toBeVisible();
  await expect(page.getByText("Athlet:in offen")).toBeVisible();

  const menu = page.getByRole("button", {
    name: "Weitere Aktionen für Felix Gehring",
  });
  const pdf = page.getByRole("button", {
    name: "Startberechtigung für Felix Gehring als PDF herunterladen",
  });
  await expect(menu).toBeVisible();
  await expect(pdf).toBeVisible();
  const complete = page.getByRole("button", { name: "Angaben ergänzen" });
  await expect(complete).toBeVisible();
  const menuBox = await menu.boundingBox();
  const pdfBox = await pdf.boundingBox();
  expect(menuBox).not.toBeNull();
  expect(pdfBox).not.toBeNull();
  expect(menuBox!.x).toBeLessThan(pdfBox!.x);

  await menu.click();
  await page
    .getByRole("menuitem", { name: "Unterschriftslink erstellen" })
    .click();
  await expect(page.getByText("Signaturlink-Aktion")).toBeVisible();
  await pdf.click();
  await expect(page.getByText("PDF-Aktion")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(menu).toBeVisible();
  await expect(pdf).toBeVisible();
  const narrowMenu = await menu.boundingBox();
  const narrowPdf = await pdf.boundingBox();
  expect(narrowMenu!.y).toBeCloseTo(narrowPdf!.y, 0);
  expect(
    await menu.evaluate(
      (element, other) =>
        Boolean(
          element.compareDocumentPosition(other) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      await pdf.elementHandle(),
    ),
  ).toBe(true);
  await complete.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Passfoto" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Startberechtigungsabzeichen" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Gesundheitserklärung" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Stammdaten" })).toHaveCount(
    0,
  );
});

for (const width of [375, 768, 1440])
  test("Kader und Profile bei " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height: 880 });
    const check = async (step: string) => {
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      expect(
        await page
          .locator("table,[role=dialog]")
          .evaluateAll((nodes) =>
            nodes.every(
              (n) =>
                n.getBoundingClientRect().width <= window.innerWidth &&
                n.scrollWidth <= n.clientWidth + 1,
            ),
          ),
      ).toBe(true);
      await page.screenshot({
        path: info.outputPath(step + ".png"),
        fullPage: true,
      });
    };
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    await page.goto("/browser-tests/fixtures/squad-row.html?members");
    await expect(button("Lena Groß")).toBeVisible();
    await check("members");
    await button("Unterschriften von Lena Groß prüfen").click();
    await expect(button("Freigeben")).toBeVisible();
    await check("review");
    await button("Ablehnen").click();
    await expect(button("Freigeben")).toHaveCount(0);
    await expect(button("Ablehnen")).toBeDisabled();
    await button("Abbrechen").click();

    await button("Alle Anfragen anzeigen").click();
    await expect(page.getByRole("dialog")).toContainText("Timo Berger");
    await page.keyboard.press("Escape");
    await button("Angaben ergänzen für Lena Groß").click();
    await expect(page.getByRole("heading", { name: "Passfoto" })).toBeVisible();
    await page
      .getByText("Startberechtigungsabzeichen", { exact: true })
      .click();
    await check("requirements");
    await button("Abzeichen speichern").click();
    await expect(page.getByRole("alert")).toBeVisible();
    await page.getByText("Gesundheitserklärung", { exact: true }).click();
    await button("Erklärung speichern").click();
    await expect(page.getByText("Bitte ein Dokument auswählen.")).toBeVisible();

    await page.keyboard.press("Escape");
    await button("Hinzufügen").click();
    await page.getByLabel("Zuordnen: Kim Schulze").click();
    await button("Hinzufügen (1)").click();
    await expect(button("Kim Schulze")).toBeVisible();
    await page.getByLabel("Mitglieder suchen").fill("Kim");
    await page.getByLabel("Alle sichtbaren Mitglieder auswählen").click();
    await expect(page.getByText("1 ausgewählt")).toBeVisible();
    await check("selection");
    await button("Weitere Aktionen für Auswahl").click();
    await page.getByRole("menuitem", { name: "Aus Kader entfernen" }).click();
    await button("Abbrechen").click();
    await expect(button("Kim Schulze")).toBeVisible();
    await page.getByLabel("Mitglieder suchen").fill("xyz");
    await button("Filter zurücksetzen").click();
    await expect(page.getByText("1 ausgewählt")).toHaveCount(0);
    await button("Zurück zu Kader").click();
    await check("squads");
    await page.evaluate(() =>
      Object.defineProperty(crypto, "randomUUID", { value: undefined }),
    );
    await button("Kader anlegen").click();
    await page.getByLabel("Name", { exact: true }).fill("Herbst");
    await button("Anlegen").click();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await button("Details für Landesmeisterschaften öffnen").click();
    await button("Lena Groß").press("Enter");
    await check("profile");
    await button("Zurück zu Kader").click();
    await page.goto("/browser-tests/fixtures/squad-row.html?athletes");
    await button("Athlet:innen suchen").click();
    await page.getByRole("searchbox").fill("Jonas");
    await check("athletes");
    await page.keyboard.press("Escape");
    await expect(button("Athlet:innen suchen")).toBeFocused();
    await page.goto("/browser-tests/fixtures/squad-row.html?org");
    await page.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", { value: undefined }),
    );
    await page.getByRole("button", { name: /Link kopieren ·/ }).click();
    await button("Link kopieren").click();
    await expect(
      page.getByRole("status").filter({ hasText: "manuell" }),
    ).toBeVisible();
    await button("Fertig").click();
    await check("org");
    await page.goto("/browser-tests/fixtures/squad-row.html?home");
    await expect(
      page.getByRole("heading", { name: "Übersicht" }),
    ).toBeVisible();
    await check("home");
  });
