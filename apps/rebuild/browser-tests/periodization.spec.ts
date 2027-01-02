import { expect, test } from "@playwright/test";
test.use({ locale: "de-DE" });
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
    await expect(button("Saison bearbeiten")).toBeVisible();
    await check("season");
    await page.getByRole("button", { name: /^Makro 1/ }).press("Enter");
    await check("macro");
    await page.getByRole("button", { name: /GZ1 · Grundlagen/ }).click();
    await check("phase");
    await page.getByRole("button", { name: /^KW / }).first().click();
    await check("week");
    await button("Nächster Zeitraum").click();
    await button("Aktionen für KW 04 · 2027").click();
    await page.getByRole("menuitem", { name: "Zeitraum bearbeiten" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await button("Abbrechen").click();
    await button("Saison 2027").click();
    await page
      .getByRole("button", { name: /^GZ1 ·/ })
      .first()
      .press("Space");
    await button("Saison 2027").click();
    await button("Saison bearbeiten").click();
    await button("Landesmeisterschaft entfernen").click();
    await button("Hauptwettkampf 1 entfernen").click();
    await button("Periodisierung entfernen").click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Abbrechen" })
      .click();
    await expect(page.locator("output")).toBeEmpty();
    await button("Wettkampf").click();
    await page.getByLabel("Datum").fill("2027-08-01");
    await button("Wettkampf").click();
    await page.getByLabel("Datum").last().fill("2027-07-30");
    await expect(page.getByRole("alert")).toContainText("Kalenderwoche");
    await page.getByLabel("Datum").last().fill("2027-10-10");
    const help = button("Saisonprofil erklären");
    await help.press("Enter");
    const popup = page.getByRole("dialog", { name: "Saisonprofil erklärt" });
    await expect(popup).toContainText("Wochen bleiben unverändert");
    await expect(popup.getByRole("listitem")).toHaveCount(4);
    await expect(popup).toContainText("Rettungssport (Sprint)");
    await check("profile");
    await page.keyboard.press("Escape");
    await expect(help).toBeFocused();
    await page.getByRole("combobox", { name: "Trainingsetappe" }).click();
    await page.getByRole("option", { name: "Aufbautraining" }).click();
    await check("setup");

    await expect(page.getByLabel("Planungsfeedback")).toContainText(
      "Zusätzliches Highlight empfohlen ·",
    );
    await expect(page.getByLabel("Datum").first()).toHaveValue("2027-08-01");
    await button("Saison speichern").click();
    await expect(page.getByRole("alertdialog")).toContainText(
      "Trainingspläne bleiben unverändert",
    );
    await page.keyboard.press("Escape");
    await expect(page.locator("output")).toBeEmpty();
    await button("Saison speichern").click();
    await button("Zyklen neu berechnen").click();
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
    await button("Saison bearbeiten").click();
    await button("Landesmeisterschaft entfernen").click();
    await button("Hauptwettkampf 1 entfernen").click();
    await button("Periodisierung entfernen").click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Periodisierung entfernen" })
      .click();
    await expect(page.locator("output")).not.toContainText('"highlights"');
    await expect(page.getByRole("button", { name: /^Makro 1/ })).toBeVisible();
  });
}

test("Eine neue Saison benötigt nur Beginn und Wettkampfdatum", async ({
  page,
}) => {
  await page.goto("/browser-tests/fixtures/periodization.html?empty");
  await page.getByRole("button", { name: "Saison anlegen" }).click();
  await expect(page.getByLabel("Ende", { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("Saisonbeginn")).toHaveValue("2027-01-04");
  await expect(
    page.getByRole("combobox", { name: "Trainingsetappe" }),
  ).toContainText("Offen");
  const save = page.getByRole("button", { name: "Saison speichern" });
  await expect(save).toBeDisabled();
  await page.getByLabel("Datum").fill("2027-04-10");
  await expect(page.getByRole("region", { name: "Vorschau" })).toContainText(
    "16 Wochen",
  );
  await save.click();
  await expect(page.locator("output")).toContainText('"replaceExisting":false');
});
test("Makrozyklen sind nur über die Saison planbar", async ({ page }) => {
  await page.goto("/browser-tests/fixtures/periodization.html");
  await page.getByRole("button", { name: "Aktionen für Saison 2027" }).click();
  await expect(
    page.getByRole("menuitem", { name: /Makrozyklus|Zeitraum bearbeiten/ }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: /^Makro 1/ }).click();
  await expect(
    page.getByRole("button", { name: /Aktionen für Makrozyklus|^Bearbeiten$/ }),
  ).toHaveCount(0);
});
test("Saison als A4-Querformat", async ({ page }, info) => {
  await page.goto("/browser-tests/fixtures/periodization.html?events");
  await page.getByRole("button", { name: "Aktionen für Saison 2027" }).click();
  await expect(
    page.getByRole("menuitem", { name: "Saison als PDF" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sp-cycle")).toHaveCount(2);
  const single = page
    .locator(".sp-phases > div")
    .filter({ has: page.locator(".sp-weeks span:only-child") });
  await expect(single.first().locator("small")).toHaveText(/^\d{2}\.\d{2}\.$/);
  const cycle = page.locator(".sp-cycle").first();
  await expect(cycle).toContainText("01.02.–13.02. Winterferien");
  const coords = await cycle.evaluate((el) => {
    const bar = el.querySelector(".sp-phases")!.getBoundingClientRect();
    const marker = (kind: string) =>
      el.querySelector('[data-event="' + kind + '"]')!.getBoundingClientRect();
    const race = marker("B"),
      vacation = marker("holidays");
    return [
      (race.left + race.width / 2 - bar.left) / bar.width,
      (vacation.left - bar.left) / bar.width,
      vacation.width / bar.width,
    ];
  });
  expect(coords[0]).toBeCloseTo(61.5 / 105, 3);
  expect(coords[1]).toBeCloseTo(28 / 105, 3);
  expect(coords[2]).toBeCloseTo(13 / 105, 3);
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.load(
    await page.pdf({
      path: info.outputPath("season.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
    }),
  );
  expect(pdf.getPageCount()).toBe(1);
  expect(pdf.getPage(0).getWidth()).toBeGreaterThan(840);
});
test("A4 mit Umbruch zwischen Makrozyklen", async ({ page }, info) => {
  await page.goto("/browser-tests/fixtures/periodization.html?longSeason");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sp-cycle")).toHaveCount(5);
  const first = page.locator(".sp-phases").first();
  const offsets = await first.evaluate((node) => {
    const { left, width } = node.getBoundingClientRect();
    const marker = node.querySelector(".sp-race")!.getBoundingClientRect();
    const feb = node.querySelector(".sp-boundary")!.getBoundingClientRect();
    return [
      (marker.left + marker.width / 2 - left) / width,
      (feb.left - left) / width,
    ];
  });
  // 4 January to 6 March (middle of race day), and 1 February.
  const days = (await first.locator(".sp-weeks span").count()) * 7;
  expect(offsets[0]).toBeCloseTo(61.5 / days, 3);
  expect(offsets[1]).toBeCloseTo(28 / days, 3);
  const bars = await page.locator(".sp-phases").evaluateAll((nodes) =>
    nodes.map((node) => ({
      width: node.getBoundingClientRect().width,
      weeks: node.querySelectorAll(".sp-weeks span").length,
    })),
  );
  expect(new Set(bars.map((b) => b.weeks)).size).toBeGreaterThan(1);
  for (const bar of bars)
    expect(bar.width / bar.weeks).toBeCloseTo(bars[0].width / bars[0].weeks, 1);
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.load(
    await page.pdf({
      path: info.outputPath("long.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
    }),
  );
  expect(pdf.getPageCount()).toBe(2);
});

for (const width of [375, 768, 1440])
  test(
    "Ferien ohne Zyklusersatz speichern bei " + width + "px",
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/browser-tests/fixtures/periodization.html");
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      await button("Saison bearbeiten").click();
      await button("Zeitraum").press("Enter");
      await page.getByLabel("Datum", { exact: true }).last().fill("2027-02-01");
      await page
        .locator("summary")
        .filter({ hasText: "Ohne Planänderung" })
        .click();
      await page.getByLabel("Bis (optional)").last().fill("2027-02-14");
      await page.getByLabel("Verfügbarkeit", { exact: true }).click();
      await page.getByRole("option", { name: "Kein Training" }).click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: info.outputPath("ferien.png"),
        fullPage: true,
      });
      await button("Saison speichern").click();
      await expect(page.locator("output")).toContainText(
        '"availability":"none"',
      );
      await expect(page.locator("output")).not.toContainText("replaceExisting");
    },
  );
for (const width of [375, 768, 1440])
  test(
    "Ferienkalender und Saisonwechsel bei " + width + "px",
    async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(
        "/browser-tests/fixtures/periodization.html?multi&calendar",
      );
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const summary = page
        .locator("summary")
        .filter({ hasText: "Termine und Zeiträume" });
      await expect(summary).toBeVisible();
      const strip = page.locator("[data-event-strip]").first();
      await expect(strip).toHaveCSS("height", "40px");
      expect(
        await strip.evaluate((el) => el.getBoundingClientRect().right),
      ).toBeLessThanOrEqual(width);
      const tops = await strip
        .locator("button")
        .evaluateAll((buttons) =>
          buttons.map((b) => b.getBoundingClientRect().top),
        );
      expect(new Set(tops).size).toBe(1);
      const trigger = strip.getByRole("button", { name: /Osterferien/ });
      await trigger.press("Enter");
      await expect(
        page.getByRole("dialog", { name: "Termindetails" }),
      ).toContainText("Osterferien");
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
      await summary.click();
      await expect(
        page
          .locator("details[open] strong")
          .filter({ hasText: "Fronleichnam" })
          .first(),
      ).toBeVisible();
      await summary.click();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        fullPage: true,
        path: info.outputPath("calendar.png"),
      });
      await page.emulateMedia({ media: "print" });
      await expect(page.locator(".season-print").first()).toContainText(
        "Christi Himmelfahrt",
      );
      await expect(page.locator(".sp-cycle").first()).toContainText(
        "Osterferien",
      );
      if (width === 1440)
        await page.pdf({
          path: info.outputPath("calendar.pdf"),
          preferCSSPageSize: true,
          printBackground: true,
        });
      await page.emulateMedia({ media: "screen" });
      await page.getByLabel("Saison wechseln").click();
      await page.getByRole("option", { name: /2028/ }).click();
      await expect(button("Saison planen")).toBeVisible();
      await expect(page.getByText("Osterferien", { exact: true })).toHaveCount(
        0,
      );
      await button("Aktionen für Saison 2028").click();
      await page.getByRole("menuitem", { name: "Saison anlegen" }).click();
      await expect(page.getByLabel("Beginn")).toHaveValue("2029-01-01");
      await button("Abbrechen").click();
      await button("Saison planen").click();
      await page.getByLabel("Feiertage anzeigen").click();
      await page.getByRole("option", { name: "Nordrhein-Westfalen" }).click();
      await page.getByLabel("Schulferien anzeigen").click();
      await page.getByRole("option", { name: "Bayern" }).click();
      await expect(
        page.getByRole("region", { name: "Vorschau" }),
      ).toContainText("Sommerferien");
      await button("Saison speichern").click();
      const saved = JSON.parse(await page.locator("output").innerText());
      expect(saved.events).toBeUndefined();
      expect(saved).toMatchObject({
        seasonId: "season2",
        holidayState: "BY",
        publicHolidayState: "NW",
        expectedNodes: [],
      });
    },
  );

test("Saison-PDF vom Hochformat aus herunterladen", async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.goto(
    "/browser-tests/fixtures/periodization.html?longSeason&calendar&events",
  );
  await page.getByRole("button", { name: "Aktionen für Saison 2027" }).click();
  const download = page.waitForEvent("download", { timeout: 15000 });
  await expect(page.getByRole("menuitem", { name: /drucken/i })).toHaveCount(0);
  await page.getByRole("menuitem", { name: "Saison als PDF" }).click();
  await page.getByRole("button", { name: /PDF erstellen/ }).click();
  const file = info.outputPath("mobile.pdf");
  await (await download).saveAs(file);
  const { readFile } = await import("node:fs/promises");
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(await readFile(file));
  expect(doc.getPageCount()).toBe(2);
  expect(doc.getAuthor()).toBe("lifesaving.team - Felix Gehring, 2027");
  for (const sheet of doc.getPages())
    expect(sheet.getWidth()).toBeGreaterThan(sheet.getHeight());
});

test("Saison und ausgewählten Arbeitsbogen kombinieren", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.exposeFunction("scheduleCall", () => ({
    slots: [
      {
        id: "w",
        weekday: 3,
        time: "17:00",
        activity: "Wasser",
        location: "Bad",
        minutes: 60,
        poolMeters: 25,
      },
    ],
    referenceVolume: { distanceMeters: 1800, durationMinutes: 60 },
  }));
  await page.goto("/browser-tests/fixtures/periodization.html?longSeason");
  await page.getByRole("button", { name: "Aktionen für Saison 2027" }).click();
  await page.getByRole("menuitem", { name: "Saison als PDF" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Saisonübersicht").uncheck();
  await expect(
    dialog.getByRole("button", { name: "PDF erstellen" }),
  ).toBeDisabled();
  await dialog.getByLabel(/Makrozyklus 1/).check();
  await expect(
    dialog.getByRole("button", { name: /PDF erstellen · 1 Seite$/ }),
  ).toBeEnabled();
  await dialog.getByLabel("Saisonübersicht").check();
  const download = page.waitForEvent("download");
  await dialog
    .getByRole("button", { name: /PDF erstellen · 3 Seiten/ })
    .click();
  const file = info.outputPath("kombiniert.pdf");
  await (await download).saveAs(file);
  const { readFile } = await import("node:fs/promises");
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load(await readFile(file));
  expect(doc.getPageCount()).toBe(3);
});

test("Mobile Makroauswahl bleibt bei einem Abfragefehler bedienbar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.exposeFunction("scheduleCall", () => {
    throw new Error("Missing printSchedule");
  });
  await page.goto("/browser-tests/fixtures/periodization.html?longSeason");
  await page.getByRole("button", { name: "Aktionen für Saison 2027" }).click();
  await page.getByRole("menuitem", { name: "Saison als PDF" }).click();
  const dialog = page.getByRole("dialog");
  const macro = dialog.getByLabel(/Makrozyklus 1/);
  await macro.check();
  await expect(dialog.getByRole("alert")).toContainText("Wochenplanung");
  await expect(
    dialog.getByRole("button", { name: "Arbeitsbögen nicht verfügbar" }),
  ).toBeDisabled();
  await macro.uncheck();
  await expect(
    dialog.getByRole("button", { name: /PDF erstellen/ }),
  ).toBeEnabled();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
});

test("Alle Arbeitsbögen ohne Übersicht auf dem Smartphone", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.exposeFunction("scheduleCall", () => ({
    slots: [
      {
        id: "w",
        weekday: 3,
        time: "17:00",
        activity: "Wasser",
        location: "Bad",
        minutes: 60,
        poolMeters: 25,
        focuses: ["A", "SA"],
      },
    ],
    weeks: {},
    pools: {},
    referenceVolume: { distanceMeters: 1800, durationMinutes: 60 },
  }));
  await page.goto(
    "/browser-tests/fixtures/periodization.html?longSeason&calendar&events",
  );
  await page.getByRole("button", { name: "Aktionen für Saison 2027" }).click();
  await page.getByRole("menuitem", { name: "Saison als PDF" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Saisonübersicht").uncheck();
  await dialog.getByRole("button", { name: "Alle auswählen" }).click();
  const download = page.waitForEvent("download", { timeout: 15000 });
  await dialog.getByRole("button", { name: /PDF erstellen ·/ }).click();
  const file = info.outputPath("arbeitsboegen.pdf");
  await (await download).saveAs(file);
  const { readFile } = await import("node:fs/promises");
  const { PDFDocument } = await import("pdf-lib");
  expect(
    (await PDFDocument.load(await readFile(file))).getPageCount(),
  ).toBeGreaterThanOrEqual(5);
});

test("Fehlendes PDF-Modul bietet Neuladen an", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.route("**/seasonPdf.ts*", (route) => route.abort());
  await page.goto("/browser-tests/fixtures/periodization.html?longSeason");
  await page.getByRole("button", { name: "Aktionen für Saison 2027" }).click();
  await page.getByRole("menuitem", { name: "Saison als PDF" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /PDF erstellen/ }).click();
  await expect(dialog.getByRole("alert")).toContainText("lade die Seite neu");
  await expect(
    dialog.getByRole("button", { name: "Seite neu laden" }),
  ).toBeEnabled();
  await expect(dialog.getByRole("button", { name: "Abbrechen" })).toBeEnabled();
});

test("protected season previews and exports frozen sets without a live schedule", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/browser-tests/fixtures/periodization.html?saved&load");
  await expect(page.getByText(/Geschützter Saisonplan/)).toBeVisible();
  await expect(page.getByText("Saison bearbeiten")).toHaveCount(0);
  await page.locator("summary").filter({ hasText: "Makrozyklus 1" }).click();
  await expect(page.getByText(/· BZ /).first()).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  page.once("dialog", (d) => d.dismiss());
  await page.getByText("Entwurf aktivieren").click();
  await expect(page.locator("output")).toBeEmpty();
  await page.getByRole("button", { name: "PDF erstellen" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByText("Makrozyklus 1").click();
  const download = page.waitForEvent("download");
  await dialog.getByRole("button", { name: /PDF erstellen/ }).click();
  expect(await (await download).failure()).toBeNull();
});

test("saving a season requires a name and submits its full revision", async ({
  page,
}) => {
  await page.goto("/browser-tests/fixtures/periodization.html");
  await page.getByRole("button", { name: "Planungsstände" }).click();
  const save = page.getByRole("button", { name: "Planungsstand sichern" });
  await expect(save).toBeDisabled();
  await page.getByLabel("Bezeichnung").fill("Januar");
  await save.click();
  const args = JSON.parse(await page.locator("output").innerText());
  expect(args).toMatchObject({
    name: "Januar",
    seasonId: "season",
    expectedUpdatedAt: 1,
  });
  expect(args.expectedNodes.length).toBeGreaterThan(20);
});
