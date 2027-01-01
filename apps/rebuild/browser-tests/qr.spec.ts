import { expect, test } from "@playwright/test";

for (const width of [375, 1280]) {
  test(`long QR targets keep the preview within the layout at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/qr");
    const preview = page.locator("aside svg[aria-label='QR-Code']");
    await expect(preview).toBeVisible();
    const initialWidth = await preview.evaluate(
      (el) => el.getBoundingClientRect().width,
    );
    for (const length of [900, 3000]) {
      const url = "https://example.org/?q=" + "a".repeat(length);
      await page.getByLabel("Zieladresse").fill(url);
      await expect(page.locator("aside [title]")).toHaveAttribute("title", url);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (length === 900) {
        expect(
          await preview.evaluate((el) => el.getBoundingClientRect().width),
        ).toBe(initialWidth);
      }
    }
  });
}

test("DLRG lines retain their own glyph widths at a common size", async ({
  page,
}) => {
  await page.goto("/qr");
  await page.getByLabel("DLRG-Wortmarke").check();
  await page.getByLabel("Zeile 1").fill("iiiiiiiiiiii");
  await page.getByLabel("Zeile 2").fill("WWWWWWWWWWWWWWWWWW");
  const lines = page.locator("aside svg path[aria-label]");
  await expect(lines).toHaveCount(2);
  const [first, second] = await lines.evaluateAll((nodes) =>
    nodes.map((node) => {
      const text = node as SVGPathElement;
      const rect = text.getBoundingClientRect();
      return {
        outline: text.getAttribute("d"),
        height: rect.height,
        width: rect.width,
        fits: rect.right < text.ownerSVGElement!.getBoundingClientRect().right,
      };
    }),
  );
  expect(first.outline).toMatch(/^M/);
  expect(first.height / second.height).toBeCloseTo(1, 0);
  expect(first.width).toBeLessThan(second.width / 2);
  expect(second.fits).toBe(true);
});

test("centered branding follows QR styling and supports original colors", async ({
  page,
}) => {
  await page.goto("/qr");
  await page.getByLabel("DLRG-Wortmarke").check();
  await page.getByRole("button", { name: "Mittig im Code" }).click();
  await page.getByRole("button", { name: "Automatisch", exact: true }).click();
  await page.getByRole("button", { name: "DLRG-Blau" }).click();
  const mark = page.locator('aside g[aria-label="DLRG"]');
  const background = mark.locator("rect");
  await expect(background).toHaveAttribute("fill", "#0069b4");
  await page.getByRole("button", { name: "Eckig", exact: true }).click();
  await expect(background).toHaveAttribute("rx", "0");
  await page.getByRole("button", { name: "Original", exact: true }).click();
  await expect(background).toHaveAttribute("fill", "#e30613");
  await expect(mark).toHaveAttribute("fill", "#ffed00");
  const preview = page.locator("aside svg[aria-label]");
  const box = await preview.boundingBox();
  expect(box?.width).toBe(box?.height);
  await page.getByRole("button", { name: "Unter dem Code" }).click();
  await expect
    .poll(async () => (await preview.boundingBox())!.height)
    .toBeGreaterThan(box!.height);
});

test("DLRG defaults and pasted addresses share one HTTPS prefix", async ({
  page,
}) => {
  await page.goto("/qr");
  const input = page.getByLabel("Zieladresse");
  await expect(input).toHaveValue("neuenkirchen.dlrg.de");
  await expect(page.locator("aside [title]")).toHaveAttribute(
    "title",
    "https://neuenkirchen.dlrg.de/",
  );
  await expect(
    page.getByRole("button", { name: "Abgerundet" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('aside g[aria-label="DLRG"]')).toHaveAttribute(
    "fill",
    "#e30613",
  );
  await input.evaluate((el) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text/plain", " HTTP://example.org/a?q=1#test ");
    el.dispatchEvent(
      new ClipboardEvent("paste", {
        clipboardData,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  await expect(input).toHaveValue("example.org/a?q=1#test");
  await expect(page.locator("aside [title]")).toHaveAttribute(
    "title",
    "https://example.org/a?q=1#test",
  );
  await input.fill("example.com");
  await expect(page.locator("aside [title]")).toHaveAttribute(
    "title",
    "https://example.com/",
  );
});

test("banner sizing, alignment and frame are reflected in the exported SVG", async ({
  page,
}) => {
  await page.goto("/qr");
  const mark = page.locator('aside g[aria-label="DLRG"]');
  const slider = page.locator("#brand-width");
  await expect(slider).toHaveValue("100");
  await page.getByRole("button", { name: "Automatische Breite" }).click();
  await page.getByLabel("Zeile 1").fill("");
  await page.getByLabel("Zeile 2").fill("");
  await expect(slider).toHaveValue("60");
  await page.getByLabel("Zeile 1").fill("Ortsgruppe");
  await expect(slider).toHaveValue("88");
  await slider.fill("50");
  await page.getByRole("button", { name: "Links", exact: true }).click();
  const left = await mark.boundingBox();
  await page.getByRole("button", { name: "Rechts", exact: true }).click();
  expect((await mark.boundingBox())!.x).toBeGreaterThan(left!.x);
  await page.getByRole("button", { name: "Automatische Breite" }).click();
  await expect(slider).toHaveValue("88");
  await page.getByRole("button", { name: "Doppelt" }).click();
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "SVG", exact: true }).click(),
  ]);
  const stream = await file.createReadStream();
  let xml = "";
  for await (const chunk of stream) xml += chunk.toString();
  expect(xml).toContain('aria-label="Rahmen"');
  expect(xml).toContain('aria-label="Ortsgruppe"');
  await expect(page.locator("main")).not.toContainText("Convex");
});

test("short link controls appear only for a strictly shorter result", async ({
  page,
}) => {
  await page.goto("/qr");
  const input = page.getByLabel("Zieladresse");
  const action = page.getByRole("button", { name: "Kurzlink erstellen" });
  const notice = page.getByText(/Nur beim Kürzen/);
  await expect(action).toHaveCount(0);
  await expect(notice).toHaveCount(0);
  const length = new URL("/s/0123456789ab", page.url()).href.length;
  const equal = "https://example.org/".padEnd(length, "a");
  await input.fill(equal);
  await expect(action).toHaveCount(0);
  await input.fill(equal + "b");
  await expect(action).toBeVisible();
  await expect(notice).toBeVisible();
  await input.fill("dlrg.de");
  await expect(action).toHaveCount(0);
  await expect(notice).toHaveCount(0);
});

test("copies the current framed preview as a PNG image", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/qr");
  const image = page.getByRole("img", { name: "QR-Code als PNG" });
  await expect(image).toBeVisible();
  const original = await image.getAttribute("src");
  await page.getByRole("button", { name: "Doppelt" }).click();
  await expect(image).toBeVisible();
  await expect(image).not.toHaveAttribute("src", original!);
  await page.getByRole("button", { name: "Bild kopieren" }).click();
  await expect(page.getByRole("status")).toHaveText("Bild kopiert.");
  expect(
    await image.evaluate(async (el) => {
      const [item] = await navigator.clipboard.read();
      const png = await item.getType("image/png");
      const bitmap = await createImageBitmap(png);
      const img = el as HTMLImageElement;
      return (
        bitmap.width === img.naturalWidth &&
        bitmap.height === img.naturalHeight &&
        bitmap.height > bitmap.width
      );
    }),
  ).toBe(true);
});

test("QR settings survive sharing and reload without adding history entries", async ({
  page,
}) => {
  await page.goto("/qr");
  const pressed = async (name: string) =>
    expect(page.getByRole("button", { name, exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  await pressed("Ecken");
  await pressed("Unter dem Code");
  await pressed("Auf Weiß");
  await expect(page.getByLabel("Zeile 1")).toHaveValue("Neuenkirchen/");
  await expect(page.getByLabel("Zeile 2")).toHaveValue("Wettringen e.V.");
  const count = await page.evaluate(() => history.length);
  const input = "example.org/a?b=1&c=2#ziel";
  await page.getByLabel("Zieladresse").fill(input);
  for (const name of ["Rund", "DLRG-Blau", "Doppelt", "Original", "Rechts"])
    await page.getByRole("button", { name, exact: true }).click();
  await page.getByLabel("Zeile 1").fill("Münster & Köln");
  await page.getByLabel("Zeile 2").fill("");
  await page.locator("#brand-width").fill("75");
  await expect(page).toHaveURL(/#.*manualWidth=75/);
  expect(await page.evaluate(() => history.length)).toBe(count);
  await page.reload();
  await expect(page.getByLabel("Zieladresse")).toHaveValue(input);
  await expect(page.getByLabel("Zeile 1")).toHaveValue("Münster & Köln");
  await expect(page.getByLabel("Zeile 2")).toHaveValue("");
  await expect(page.locator("#brand-width")).toHaveValue("75");
  for (const name of ["Rund", "DLRG-Blau", "Doppelt", "Original", "Rechts"])
    await pressed(name);
});
