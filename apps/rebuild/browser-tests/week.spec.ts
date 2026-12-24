import { expect, test } from "@playwright/test";
import { makeFunctionReference } from "convex/server";
import { trainingFixture } from "../tests/trainingFixture";
test.use({ locale: "de-DE" });
for (const width of [375, 768, 1440])
  test(
    "Normalwoche, Training und Plan bei " + width + "px",
    async ({ page }, info) => {
      const { coach, groupId } = await trainingFixture();
      await page.exposeFunction(
        "scheduleCall",
        async (name: string, args: Record<string, unknown>) => {
          if (!name.startsWith("schedule:"))
            throw Error("Unknown test function");
          const input = { ...args, groupId };
          return [
            "schedule:week",
            "schedule:upcoming",
            "schedule:previewTemplate",
          ].includes(name)
            ? coach.query(makeFunctionReference<"query">(name), input)
            : coach.mutation(makeFunctionReference<"mutation">(name), input);
        },
      );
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
      await button("Training").click();
      await page.getByLabel("Woche wählen").fill("2099-01-05");
      await button("Normalwoche").click();
      await button("Zeitfenster").click();
      await page.getByLabel("Ort (optional)").fill("Stadtbad");
      await button("Speichern").click();
      await expect(page.getByText("Stadtbad")).toBeVisible();
      await check("normal");
      await button("Normalwoche übernehmen").click();
      await page.getByRole("spinbutton").fill("2");
      await expect(page.getByText("2 neue Termine")).toBeVisible();
      await check("apply");
      await button("Übernehmen").click();
      await expect(button("Plan schreiben")).toBeVisible();
      await check("week");
      await button("Plan schreiben").click();
      const text = page.getByRole("textbox", { name: "Trainingsplan" });
      await text.fill("## Technik\n\n- 4 × 50 m");
      await text.press("Enter");
      await expect(text).toHaveValue(/\n- $/);
      await text.pressSequentially("200 m locker");
      await button("Vorschau").click();
      await expect(
        page.getByRole("heading", { name: "Technik" }),
      ).toBeVisible();
      await check("workout");
      await button("Speichern").click();
      await button("Plan lesen").click();
      await button("Bearbeiten").click();
      await text.fill("## Abschluss");
      await text.press("Control+Enter");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await page.reload();
      await button("Training").click();
      await page.getByLabel("Woche wählen").fill("2099-01-05");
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
    },
  );
