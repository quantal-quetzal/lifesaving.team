import { expect, test } from "@playwright/test";
import { makeFunctionReference } from "convex/server";
import { api } from "../convex/_generated/api";
import { trainingFixture } from "../tests/trainingFixture";
test.use({ locale: "de-DE" });
for (const width of [375, 768, 1440])
  test(
    "Normalwoche, Training und Plan bei " + width + "px",
    async ({ page }, info) => {
      const { coach, groupId, organizationId } = await trainingFixture("ADMIN");
      await coach.mutation(api.training.saveGroup, {
        groupId,
        organizationId,
        name: "A",
        referenceVolume: { distanceMeters: 2000, durationMinutes: 45 },
      });
      await page.exposeFunction(
        "scheduleCall",
        async (name: string, args: Record<string, unknown>) => {
          if (!/^schedule:/.test(name)) throw Error("Unknown test function");
          const input =
            "organizationId" in args
              ? { ...args, organizationId }
              : { ...args, groupId };
          return [
            "schedule:week",
            "schedule:trainers",
            "schedule:context",
            "schedule:organizationResources",
            "schedule:upcoming",
            "schedule:previewTemplate",
            "schedule:previewChanges",
          ].includes(name)
            ? coach.query(makeFunctionReference<"query">(name), input)
            : coach.mutation(makeFunctionReference<"mutation">(name), input);
        },
      );
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/browser-tests/fixtures/periodization.html?resources");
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
      const choose = async (name: string, option: string) => {
        await page.getByRole("combobox", { name, exact: true }).click();
        await page.getByRole("option", { name: option, exact: true }).click();
      };
      await button("Trainer").click();
      await page.getByLabel("Vorname").fill("Kim");
      await page.getByLabel("Nachname").fill("Seidel");
      await button("Speichern").click();
      await expect(button("Kim Seidel")).toBeVisible();
      await button("Trainingsstätte").click();
      await page.getByLabel("Name", { exact: true }).fill("Stadtbad");
      await choose("Bahnlänge", "25 m");
      await page
        .getByRole("spinbutton", { name: "Bahnen", exact: true })
        .fill("5");
      await button("Speichern").click();
      await expect(page.getByText("Stadtbad")).toBeVisible();
      await check("organization");
      await page.goto("/browser-tests/fixtures/periodization.html?load");
      await button("Aktionen für Wettkampfteam").click();
      await page
        .getByRole("menuitem", { name: "Bearbeiten", exact: true })
        .click();
      const trainer = page.getByRole("checkbox", { name: "Kim Seidel" });
      await trainer.press("Space");
      await expect(trainer).toBeFocused();
      await expect(
        page.getByRole("combobox", { name: "Gruppenleitung" }),
      ).toContainText("Kim Seidel");
      await page.getByText("Referenzumfang", { exact: true }).click();
      await page.getByLabel("Meter", { exact: true }).fill("2000");
      await page.getByLabel("Minuten", { exact: true }).fill("45");
      await check("team");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await button("Training").click();
      await page.getByLabel("Woche wählen").fill("2099-01-05");
      await button("Normalwoche").click();
      await button("Erstes Zeitfenster").click();
      await button("Montag").press("Space");
      await button("Mittwoch").click();
      await expect(button("2 Zeiten speichern")).toBeEnabled();
      await button("Mittwoch").click();

      await choose("Trainingsleitung", "Kim Seidel");
      await choose("Trainingsstätte", "Stadtbad");
      await page.getByLabel("Bahnen von 5").fill("1");
      await page.getByLabel("Notiz zur Einheit").fill("Technik");
      await button("Ausdauer").click();
      await button("Schnelligkeit").click();
      await check("conditions");
      await button("Speichern").click();
      await expect(page.getByText("Stadtbad")).toBeVisible();
      await expect(
        page.getByText("Stadtbad · 25-m-Bahn · 1 Bahn"),
      ).toBeVisible();
      await expect(page.getByText("Technik")).toBeVisible();
      await check("normal");
      await button("Termine anlegen").click();
      await button("4 Wochen").click();
      await expect(page.getByText("4 neue Termine")).toBeVisible();
      await page.getByLabel("Bis", { exact: true }).fill("2099-01-18");
      await expect(page.getByText("2 neue Termine")).toBeVisible();
      await check("apply");
      await button("2 Termine anlegen").click();
      await expect(button("Plan schreiben")).toBeVisible();
      await check("week");
      await expect(page.getByText(/Kim Seidel/).first()).toBeVisible();
      const download = page.waitForEvent("download");
      await button("Wochen-PDF").click();
      const pdf = await download;
      await pdf.saveAs(info.outputPath("week.pdf"));
      expect(await pdf.failure()).toBeNull();
      await button("Plan schreiben").click();
      await expect(page.getByRole("dialog").locator("summary")).toContainText(
        /HS 1 .*BZ/,
      );
      await expect(
        page.getByRole("dialog").getByText("Technik", { exact: true }),
      ).toBeVisible();
      const text = page.getByRole("textbox", { name: "Trainingsplan" });
      if (width === 375) {
        await text.fill("50 m locker\n".repeat(90));
        await text.press("Control+End");
        for (const height of [335, 800, 285]) {
          await page.evaluate((height) => {
            Object.defineProperty(window.visualViewport, "height", {
              configurable: true,
              value: height,
            });
            window.visualViewport!.dispatchEvent(new Event("resize"));
          }, height);
          await text.press("a");
          await expect
            .poll(() =>
              text.evaluate((el) => el.getBoundingClientRect().height),
            )
            .toBeGreaterThan(55);
          for (const el of [button("Speichern"), button("Vorschau"), text]) {
            await expect
              .poll(() => el.evaluate((e) => e.getBoundingClientRect().bottom))
              .toBeLessThanOrEqual(height);
            expect(
              await el.evaluate((e) => e.getBoundingClientRect().top),
            ).toBeGreaterThanOrEqual(0);
          }
          await expect
            .poll(() =>
              text.evaluate(
                (el) => el.scrollHeight - el.scrollTop - el.clientHeight,
              ),
            )
            .toBeLessThan(12);
        }
        await check("keyboard");
        await page.evaluate(() => {
          Reflect.deleteProperty(window.visualViewport!, "height");
          window.visualViewport!.dispatchEvent(new Event("resize"));
        });
      }
      await text.fill("## Technik");
      await expect(button("Bausteine")).toHaveCount(0);
      await expect(button("Vorschlag")).toHaveCount(0);
      await text.fill("## Technik\n\n- 4 × 50 m");
      await text.press("Enter");
      await expect(text).toHaveValue(/\n- $/);
      await text.pressSequentially("200 m locker");
      await text.fill(
        "## Technik\n\n- **4 × 50 m** Kraul, BZ3, P. 15 s\n- 2 × 100 m Rücken, Abgang 120 s\n\n4–6 × 25 m Sprint",
      );
      if (width >= 1024) {
        await expect(button("Vorschau")).toHaveCount(0);
        const live = page.getByRole("article", { name: "Trainingsplan" });
        await expect(live).toContainText("400 m");
        expect((await live.boundingBox())!.x).toBeGreaterThan(
          (await text.boundingBox())!.x + (await text.boundingBox())!.width,
        );
        const draft = await text.inputValue();
        await text.fill("## Sprint\n\n8 × 100 m Kraul");
        await expect(live).toContainText("800 m");
        await text.fill(draft);
      } else await button("Vorschau").click();
      await expect(
        page.getByRole("heading", { name: "Technik" }),
      ).toBeVisible();
      await expect(page.locator(".coach-series-timing")).toHaveText([
        "P. 15 s",
        "Abgang 120 s",
      ]);
      await expect(page.getByText("Zwischensumme · 400 m")).toBeVisible();
      await page.getByText("1 offene Strecke").click();
      await expect(page.getByText("Zeile 6 ·", { exact: false })).toBeVisible();
      const advice = page.locator("summary").filter({ hasText: "Empfehlung" });
      await advice.click();
      await expect(page.getByText(/Geplant · 400 m/)).toBeVisible();
      await expect(
        page.getByText(
          /Zeit ungeprüft|Machbarkeit prüfen|Zeit rechnerisch möglich/,
        ),
      ).toHaveCount(0);
      await expect(page.getByPlaceholder("s / 100 m")).toHaveCount(0);
      await expect(
        page
          .getByRole("dialog")
          .getByText(/× .*(?:P\. |ohne Pause).*BZ/)
          .first(),
      ).toBeVisible();
      await check("workout");
      await button("Speichern").click();
      await expect(
        page.getByRole("article", { name: "Trainingsplan" }),
      ).toContainText("400 m");
      await check("inline");
      await button("Plan bearbeiten").click();
      await text.fill("## Abschluss");
      await text.press("Control+Enter");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      const weekArgs = { groupId, monday: "2099-01-05" };
      const snapshot = await coach.query(api.schedule.week, weekArgs);
      await coach.mutation(api.schedule.saveTemplate, {
        groupId,
        revision: snapshot.revision,
        slots: snapshot.slots.map((slot) => ({
          ...slot,
          objective: "Sprint",
          venueId: undefined,
          location: "Freibad",
        })),
      });
      await page.reload();
      await button("Training").click();
      await page.getByLabel("Woche wählen").fill("2099-01-05");
      await button("Normalwoche").click();
      await button("Termine aktualisieren").click();
      await expect(
        page.getByRole("checkbox", { name: /Stadtbad → Freibad/ }),
      ).toBeVisible();
      await page.getByRole("checkbox", { name: /^Notiz/ }).click();
      await check("changes");
      await button("1 Termin ändern").click();
      await expect(page.getByRole("alertdialog")).toHaveCount(0);
      const updated = (await coach.query(api.schedule.week, weekArgs))
        .sessions[0];
      expect(updated.objective).toBe("Sprint");
      expect(updated.venueId).toBe(snapshot.slots[0].venueId);

      await expect(
        page.getByRole("heading", { name: "Abschluss" }),
      ).toBeVisible();
      await button("Plan bearbeiten").click();
      await button("Plan löschen").click();
      await button("Löschen").click();
      await expect(button("Plan schreiben")).toBeVisible();
      await page.getByRole("button", { name: /Aktionen für Montag/ }).click();
      await page.getByRole("menuitem", { name: "Bearbeiten" }).click();
      await page.getByLabel("Beginn").fill("17:30");
      await page.getByLabel("Zielumfang (m)").fill("1450");
      await button("Speichern").click();
      await expect(page.getByText("17:30 Uhr", { exact: false })).toBeVisible();
      await expect(page.getByText(/Ziel 1.450 m/)).toBeVisible();
      await page.getByRole("button", { name: /Aktionen für Montag/ }).click();
      await page.getByRole("menuitem", { name: "Löschen" }).click();
      await button("Löschen").click();
      await expect(
        page.getByText(/bleibt bei der Übernahme frei/),
      ).toBeVisible();
      await button("Nächste Woche").click();
      await expect(button("Plan schreiben")).toBeVisible();
      await button("Normalwoche").click();
      await button("Zeitfenster").click();
      await button("Montag").click();
      await expect(page.getByRole("alert")).toContainText("Montag um 18:00");
      await expect(button("Speichern")).toBeDisabled();
      await button("Montag").click();
      await button("Dienstag").click();
      await button("Freitag").click();
      await button("2 Zeiten speichern").click();
      await expect(
        page.getByText("3 Einheiten", { exact: false }),
      ).toBeVisible();
      await button("Termine anlegen").click();
      await button("4 Wochen").click();
      await expect(page.getByText("9 neue Termine")).toBeVisible();
      await button("Abbrechen").click();
      await button("Training").click();
      await button("Nächste Woche").click();
      await button("Normalwoche übernehmen").click();
      await expect(page.getByText("Dienstag · 18:00")).toBeVisible();
      await check("quick");
      await button("3 Termine anlegen").click();
      await page.getByRole("button", { name: /Aktionen für Montag/ }).click();
      await page.getByRole("menuitem", { name: "Löschen" }).click();
      await button("Löschen").click();
      await button("Fehlende Termine ergänzen (1)").click();
      await button("Ergänzen").click();
      await expect(button("Plan schreiben")).toHaveCount(3);
      await button("Auf Normalwoche zurücksetzen").click();
      await button("Zurücksetzen").click();
      await expect(button("Normalwoche übernehmen")).toBeVisible();
      await button("Saison").click();
      await button("Aktionen für Saison 2099").first().click();
      await expect(
        page.getByRole("menuitem", { name: /Normalwoche/ }),
      ).toHaveCount(0);
    },
  );
