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
      await page.exposeFunction(
        "scheduleCall",
        async (name: string, args: Record<string, unknown>) => {
          if (!/^(schedule|library):/.test(name))
            throw Error("Unknown test function");
          const input =
            "organizationId" in args
              ? { ...args, organizationId }
              : { ...args, groupId };
          return [
            "library:read",
            "schedule:week",
            "schedule:trainers",
            "schedule:context",
            "schedule:proposalHistory",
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
      await button("Material").click();
      await page.getByLabel("Bezeichnung").fill("Flipeggs");
      await button("Speichern").click();
      await expect(button("Flipeggs")).toBeVisible();
      await button("Schnorchel").click();
      await button("Deaktivieren").click();
      await expect(page.getByText("Inaktiv (1)")).toBeVisible();
      await button("Trainingsstätte").click();
      await page.getByLabel("Name", { exact: true }).fill("Stadtbad");
      await choose("Bahnlänge", "25 m");
      await page
        .getByRole("spinbutton", { name: "Bahnen", exact: true })
        .fill("5");
      await choose("Ausstattung", "Schwimmbrett");
      await button("Speichern").click();
      await expect(page.getByText("Stadtbad")).toBeVisible();
      await check("organization");
      await page.goto("/browser-tests/fixtures/periodization.html");
      await button("Aktionen für Wettkampfteam").click();
      await page
        .getByRole("menuitem", { name: "Bearbeiten", exact: true })
        .click();
      const trainer = page.getByRole("checkbox", { name: "Kim Seidel" });
      await trainer.press("Space");
      await expect(trainer).toBeFocused();
      await choose("Gruppenleitung", "Kim Seidel");
      await check("team");
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await button("Training").click();
      await page.getByLabel("Woche wählen").fill("2099-01-05");
      await button("Normalwoche").click();
      await button("Aktionen für Normalwoche").click();
      await page.getByRole("menuitem", { name: "Material der Gruppe" }).click();
      await expect(
        page.getByRole("checkbox", { name: "Schnorchel" }),
      ).toHaveCount(0);
      await page.getByRole("checkbox", { name: "Flipeggs" }).press("Space");
      await check("group-material");
      await button("Speichern").click();
      await button("Zeitfenster").click();

      await choose("Trainingsleitung", "Kim Seidel");
      await choose("Trainingsstätte", "Stadtbad");
      await page.getByText("Verfügbare Ressourcen").click();
      await choose("Bahnbelegung", "Mittel");
      await page.getByLabel("Bahnen von 5").fill("1");
      await page
        .getByRole("combobox", { name: "Material", exact: true })
        .click();
      await expect(page.getByRole("option", { name: "Flipeggs" })).toHaveCount(
        0,
      );
      await page.getByRole("option", { name: "Schwimmbrett" }).click();
      await page.getByText("Meine Präferenzen").click();
      await page.getByText("Konditionelle Ziele").click();
      await page
        .getByRole("checkbox", { name: "Aerobe Ausdauer", exact: true })
        .click();
      await page.getByText("Konditionelle Ziele").click();
      await expect(page.getByLabel(/Teilstrecke/)).toHaveCount(0);
      await check("conditions");
      await button("Speichern").click();
      await expect(page.getByText("Stadtbad")).toBeVisible();
      await expect(
        page.getByText("25-m-Bahn · 1 Bahn · Belegung mittel · Schwimmbrett"),
      ).toBeVisible();
      await expect(page.getByText("Bevorzugt · Aerobe Ausdauer")).toBeVisible();
      await check("normal");
      await button("Normalwoche anwenden").click();
      await page.getByRole("combobox", { name: "Zeitraum" }).click();
      await page.getByRole("option", { name: "Eigener Zeitraum" }).click();
      await page.getByLabel("Bis", { exact: true }).fill("2099-01-18");
      await expect(page.getByText("2 neue Termine")).toBeVisible();
      await check("apply");
      await button("2 Termine anlegen").click();
      await expect(button("Plan schreiben")).toBeVisible();
      await check("week");
      await expect(page.getByText(/Kim Seidel/).first()).toBeVisible();
      await button("Plan schreiben").click();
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
      await button("Vorschlag").click();
      await expect(page.getByText(/Importiere zuerst/)).toBeVisible();
      await button("Zurück").click();
      await coach.mutation(api.library.changeArchive, {
        revision: 0,
        action: {
          kind: "import",
          replace: false,
          jsonl: ["Kraul", "Rücken"]
            .map((task) =>
              JSON.stringify({
                version: 2,
                id: task === "Kraul" ? "a" : "b",
                sections: [
                  {
                    name: "Einstieg",
                    sets: [
                      {
                        task,
                        meters: 50,
                        repetitions: 4,
                        equipment: [],
                        restSeconds: 15,
                      },
                    ],
                  },
                ],
              }),
            )
            .join("\n"),
        },
      });
      await button("Vorschlag").click();
      const article = page.getByRole("article", { name: "Trainingsplan" });
      await expect(article).toContainText("Einstieg");
      const first = await article.innerText();
      await expect(page.getByText("Bewertung")).toHaveCount(0);
      await button("Neuer Vorschlag").click();
      await expect.poll(() => article.innerText()).not.toBe(first);
      await expect(button("Neuer Vorschlag")).toHaveCount(0);
      await check("proposal");
      await button("Zurück").click();
      await expect(text).toHaveValue("## Technik");
      await button("Vorschlag").click();
      await button("Übernehmen").click();
      await expect(text).toHaveValue(/^## Einstieg/);
      await text.fill("## Technik\n\n- 4 × 50 m");
      await text.press("Enter");
      await expect(text).toHaveValue(/\n- $/);
      await text.pressSequentially("200 m locker");
      await text.fill(
        "## Technik\n\n- **4 × 50 m** Kraul, BZ3, P. 15 s\n- 2 × 100 m Rücken, Abgang 120 s\n\n4–6 × 25 m Sprint",
      );
      await button("Vorschau").click();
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
      await check("workout");
      await button("Speichern").click();
      await button("Plan lesen").click();
      await button("Bearbeiten").click();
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
          materials: [{ id: "fins" as const, brought: true }],
          venueId: undefined,
          location: "Freibad",
        })),
      });
      await page.reload();
      await button("Training").click();
      await page.getByLabel("Woche wählen").fill("2099-01-05");
      await button("Normalwoche anwenden").click();
      await page.getByRole("checkbox", { name: "Material (1)" }).click();
      await check("changes");
      await button("1 Termin ändern").click();
      await expect(page.getByRole("alertdialog")).toHaveCount(0);
      const updated = (await coach.query(api.schedule.week, weekArgs))
        .sessions[0];
      expect(updated.materials).toEqual([{ id: "fins", brought: true }]);
      expect(updated.venueId).toBe(snapshot.slots[0].venueId);
      await button("Plan lesen").click();
      await expect(
        page.getByRole("heading", { name: "Abschluss" }),
      ).toBeVisible();
      await button("Plan löschen").click();
      await button("Löschen").click();
      await expect(button("Plan schreiben")).toBeVisible();
      await page.getByRole("button", { name: /Aktionen für Montag/ }).click();
      await page.getByRole("menuitem", { name: "Bearbeiten" }).click();
      await page.getByLabel("Beginn").fill("17:30");
      await button("Speichern").click();
      await expect(page.getByText("17:30 Uhr", { exact: false })).toBeVisible();
      await page.getByRole("button", { name: /Aktionen für Montag/ }).click();
      await page.getByRole("menuitem", { name: "Löschen" }).click();
      await button("Löschen").click();
      await expect(
        page.getByText(/bleibt bei der Übernahme frei/),
      ).toBeVisible();
      await button("Nächste Woche").click();
      await expect(button("Plan schreiben")).toBeVisible();
      await button("Saison").click();
      for (const [menu, label] of [
        ["Saison 2027", "Saison 2027"],
        ["Makrozyklus 1", "Makrozyklus 1"],
        ["GZ1", "Meso · GZ1"],
      ]) {
        if (menu === "Makrozyklus 1")
          await page.getByRole("button", { name: /^Makro 1/ }).click();
        if (menu === "GZ1")
          await page.getByRole("button", { name: /GZ1 · Grundlagen/ }).click();
        await button("Aktionen für " + menu)
          .first()
          .click();
        await page
          .getByRole("menuitem", { name: "Normalwoche anwenden" })
          .click();
        await expect(
          page.getByRole("combobox", { name: "Zeitraum" }),
        ).toContainText(label);
        if (menu === "GZ1") await check("meso");
        await button("Abbrechen").click();
      }
    },
  );
