import { expect, test } from "@playwright/test";
import { api } from "../convex/_generated/api";
import { trainingFixture } from "../tests/trainingFixture";
import type { FunctionArgs } from "convex/server";

for (const width of [375, 768, 1440])
  test("Persönliches Trainingsarchiv " + width, async ({ page }, info) => {
    const { coach } = await trainingFixture();
    await page.exposeFunction(
      "scheduleCall",
      async (
        name: string,
        args: FunctionArgs<typeof api.library.changeArchive>,
      ) => {
        if (name === "library:archive")
          return coach.query(api.library.archive, {});
        if (name === "library:changeArchive")
          return coach.mutation(api.library.changeArchive, args);
        throw Error(name);
      },
    );
    const file = Array.from({ length: 147 }, (_, i) =>
      JSON.stringify({
        version: 2,
        id: "import-" + i,
        title: "Kraultechnik " + (i + 1),
        sections: [
          {
            name: "Technik",
            sets: [
              {
                task: "Abschlag",
                equipment: ["fins"],
                repetitions: 4,
                meters: 50,
                restSeconds: 15,
              },
            ],
          },
        ],
      }),
    ).join("\n");
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const open = () => button("Trainingsarchiv").click();
    async function pick(text: string) {
      const event = page.waitForEvent("filechooser");
      await button("JSONL importieren").click();
      await (
        await event
      ).setFiles({
        name: "sessions.v2.jsonl",
        mimeType: "application/x-ndjson",
        buffer: Buffer.from(text),
      });
    }
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/browser-tests/fixtures/periodization.html?archive");
    await open();
    await pick("{}");
    await expect(page.getByRole("alert")).toContainText("Zeile 1");
    await pick(file);
    await expect(button("147 importieren")).toBeVisible();
    await page.locator("summary").first().press("Enter");
    await expect(
      page.locator("details[open]").getByText(/Pause 15 s/),
    ).toBeVisible();
    await page.screenshot({ path: info.outputPath("import.png") });
    await button("Abbrechen").click();
    await expect(page.getByText("Noch keine Einheiten.")).toBeVisible();
    await pick(file);
    await button("147 importieren").click();
    await expect(page.getByText("147 Einheiten importiert.")).toBeVisible();
    await page.reload();
    await open();
    await expect(
      page.getByText("147 Einheiten", { exact: true }),
    ).toBeVisible();
    await pick(file);
    await expect(page.getByText(/147 unverändert/)).toBeVisible();
    await button("Zurück").click();
    await pick(file.replace("Abschlag", "Sprint"));
    await expect(page.getByText(/1 geändert/)).toBeVisible();
    await page.getByRole("checkbox").press("Space");
    await button("1 importieren").click();
    await expect(page.getByText("1 Einheit importiert.")).toBeVisible();
    await page.getByLabel("Archiv durchsuchen").fill("Kraultechnik 147");
    await page.locator("summary").first().click();
    await button("Löschen").click();
    await button("Endgültig löschen").click();
    await expect(
      page.getByText("146 Einheiten", { exact: true }),
    ).toBeVisible();
    const downloaded = page.waitForEvent("download");
    await button("Exportieren").click();
    expect((await downloaded).suggestedFilename()).toBe(
      "trainingsarchiv.jsonl",
    );
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
