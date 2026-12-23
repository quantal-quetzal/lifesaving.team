import { expect, test } from "@playwright/test";

test("Kaderzeile zeigt Status und ordnet Menü vor PDF ein", async ({ page }) => {
  await page.goto("/browser-tests/fixtures/squad-row.html");
  await expect(page.getByRole("row", { name: /Felix Gehring/ })).toBeVisible();
  await expect(page.getByText("3/6 vollständig")).toBeVisible();
  await expect(page.getByText("Athlet:in offen")).toBeVisible();

  const menu = page.getByRole("button", { name: "Weitere Aktionen für Felix Gehring" });
  const pdf = page.getByRole("button", { name: "Startberechtigung für Felix Gehring als PDF herunterladen" });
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
  await page.getByRole("menuitem", { name: "Unterschriftslink erstellen" }).click();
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
    await menu.evaluate((element, other) =>
      Boolean(element.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING),
      await pdf.elementHandle(),
    ),
  ).toBe(true);
  await complete.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Passfoto" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Startberechtigungsabzeichen" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Gesundheitserklärung" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Stammdaten" })).toHaveCount(0);
});
