import { frames, styles, presets, useQrOptions } from "@/features/qr/options";
import { Frame } from "@/features/qr/Frame";
import { StyleSample } from "@/features/qr/Pattern";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useRef } from "react";
import { ConvexHttpClient } from "convex/browser";
import { Link2, QrCode } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { normalizeUrl, shortCodeLength } from "../../convex/lib/qrUrl";
import { Code } from "@/features/qr/Code";
import { matrix, shapes, type Shape } from "@/features/qr/matrix";
import { ImageActions } from "@/features/qr/ImageActions";

export const Route = createFileRoute("/qr")({ component: Generator });
const field = "w-full rounded-xl border border-ink/25 p-3 bg-white";
const button =
  "rounded-xl border border-ink/20 px-4 py-2 font-bold cursor-pointer disabled:opacity-40 hover:border-ink";
function Generator() {
  const { options, update } = useQrOptions();
  const {
    input,
    shortId,
    shape,
    colors,
    custom,
    brand,
    frame,
    alignmentX,
    manualWidth,
    middle,
    brandStyle,
    lines,
  } = options;
  const centered = brand && middle;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const brandWidth =
    manualWidth ?? (lines.some((line) => line.trim()) ? 88 : 60);
  const preview = useRef<HTMLDivElement>(null);
  const url = /^[a-z][\w+.-]*:\/\//i.test(input)
    ? null
    : normalizeUrl("https://" + input);
  function updateAddress(value: string) {
    update({
      input: value.trim().replace(/^(?:(?:https?:)?\/\/)+/i, ""),
      shortId: "",
    });
    setError("");
  }
  const shortPrefix = location.origin + "/s/";
  const canShorten =
    url !== null && url.length > shortPrefix.length + shortCodeLength;
  const short = canShorten && shortId ? shortPrefix + shortId : "";
  const target = short || url || "";
  const code = useMemo(() => matrix(target, centered), [target, centered]);
  async function shorten() {
    if (!canShorten) return;
    setBusy(true);
    setError("");
    try {
      const client = new ConvexHttpClient(import.meta.env.VITE_CONVEX_URL);
      const id = await client.mutation(api.shortLinks.create, { url });
      update({ shortId: id });
    } catch {
      setError(
        "Kurzlink konnte nicht erstellt werden. Bitte später erneut versuchen.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-6xl px-5 py-8 text-ink">
      <a href="/" className="inline-flex items-center gap-2 font-black">
        <QrCode className="rounded-lg bg-lime p-1" size={34} />
        lifesaving.team
      </a>
      <h1 className="my-7 text-4xl font-black tracking-tight sm:text-6xl">
        QR-Code erstellen
      </h1>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="space-y-6 rounded-3xl border border-ink/10 bg-white p-5 sm:p-7">
          <label className="block text-lg font-black">
            Zieladresse
            <span className="mt-2 flex items-stretch overflow-hidden rounded-xl border border-ink/25 text-base font-normal focus-within:border-ink focus-within:ring-2 focus-within:ring-lime">
              <span
                aria-hidden="true"
                className="flex items-center border-r border-ink/10 bg-paper px-3 font-semibold text-ink-soft"
              >
                https://
              </span>
              <input
                type="text"
                inputMode="url"
                autoCapitalize="none"
                autoComplete="off"
                spellCheck={false}
                aria-label="Zieladresse"
                className="min-w-0 flex-1 p-3 outline-none"
                value={input}
                disabled={busy}
                onChange={(e) => updateAddress(e.target.value)}
                onPaste={(e) => {
                  const text = e.clipboardData.getData("text/plain").trim();
                  if (
                    /^(?:https?:)?\/\//i.test(text) ||
                    (e.currentTarget.selectionStart ===
                      e.currentTarget.selectionEnd &&
                      /^[^\s/?#]+\.[^\s/?#]+(?:[/?#]|$)/.test(text))
                  ) {
                    e.preventDefault();
                    updateAddress(text);
                  }
                }}
                placeholder="dlrg.de"
              />
            </span>
          </label>
          {canShorten && (
            <div className="space-y-2">
              {short ? (
                <>
                  <a className="block break-all underline" href={short}>
                    {short}
                  </a>
                  <button
                    className={button}
                    onClick={() => update({ shortId: "" })}
                  >
                    Originaladresse verwenden
                  </button>
                </>
              ) : (
                <button
                  className={button + " inline-flex items-center gap-2"}
                  disabled={busy}
                  onClick={shorten}
                >
                  <Link2 size={18} />
                  {busy ? "Wird erstellt …" : "Kurzlink erstellen"}
                </button>
              )}
              <p className="text-sm text-ink-soft">
                Nur beim Kürzen wird die Zieladresse dauerhaft gespeichert.
                Gestaltung und Texte bleiben im Browser.
              </p>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
          <fieldset>
            <legend className="mb-3 text-lg font-black">Modulstil</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {(Object.keys(shapes) as Shape[]).map((name) => (
                <button
                  key={name}
                  aria-pressed={name === shape}
                  className="cursor-pointer rounded-xl border border-ink/15 py-3 text-xs font-bold hover:border-ink aria-pressed:border-ink aria-pressed:bg-lime"
                  onClick={() => update({ shape: name })}
                >
                  <StyleSample shape={name} centered={centered} />
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-lg font-black">Farben</legend>
            <div className="flex flex-wrap gap-2 text-sm">
              {Object.entries(presets).map(([name, color]) => (
                <button
                  key={name}
                  className={button + " aria-pressed:bg-lime"}
                  aria-pressed={!custom && colors[0] === color}
                  onClick={() => {
                    update({ custom: false, colors: Array(3).fill(color) });
                  }}
                >
                  <span
                    className="mr-2 inline-block size-3 rounded-full"
                    style={{ background: color }}
                  />
                  {name}
                </button>
              ))}
              <button
                className={button + " aria-pressed:bg-lime"}
                aria-pressed={custom}
                onClick={() => update({ custom: true })}
              >
                Individuell
              </button>
            </div>
            {custom && (
              <div className="mt-4 flex flex-wrap gap-4">
                {["Module", "Ecken", "Taktlinien"].map((name, i) => (
                  <label key={name}>
                    {name}
                    <input
                      className="block"
                      type="color"
                      value={colors[i]}
                      onChange={(e) =>
                        update({
                          colors: colors.map((c, j) =>
                            i === j ? e.target.value : c,
                          ),
                        })
                      }
                    />{" "}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-lg font-black">Rahmen</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {frames.map((name) => (
                <button
                  key={name}
                  onClick={() => update({ frame: name })}
                  aria-pressed={name === frame}
                  className="cursor-pointer rounded-xl border border-ink/15 py-3 text-xs font-bold hover:border-ink aria-pressed:border-ink aria-pressed:bg-lime"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="-4 -4 108 108"
                    className="mx-auto mb-2 size-10"
                  >
                    <Frame
                      style={name}
                      width={100}
                      height={100}
                      color="currentColor"
                    />
                    <QrCode x={18} y={18} width={64} height={64} />
                  </svg>
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-3 text-lg font-black">
            <input
              className="size-5 accent-ink"
              type="checkbox"
              checked={brand}
              onChange={(e) => update({ brand: e.target.checked })}
            />
            DLRG-Wortmarke
          </label>
          {brand && (
            <div className="space-y-2">
              <fieldset>
                <legend className="mb-2 font-bold">Position</legend>
                <div className="flex flex-wrap gap-2 text-sm">
                  {["Unter dem Code", "Mittig im Code"].map((name, i) => (
                    <button
                      key={name}
                      className={button + " aria-pressed:bg-lime"}
                      aria-pressed={middle === (i === 1)}
                      onClick={() => update({ middle: i === 1 })}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </fieldset>
              {!middle && (
                <div className="my-4 space-y-4 rounded-xl bg-paper p-4">
                  <fieldset>
                    <legend className="mb-2 font-bold">Ausrichtung</legend>
                    <div className="flex flex-wrap gap-2 text-sm">
                      {["Links", "Zentriert", "Rechts"].map((item, i) => (
                        <button
                          key={item}
                          className={button + " bg-white aria-pressed:bg-lime"}
                          aria-pressed={alignmentX === i / 2}
                          onClick={() =>
                            update({
                              alignmentX: i === 0 ? 0 : i === 1 ? 0.5 : 1,
                            })
                          }
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <label htmlFor="brand-width" className="font-bold">
                      Breite · {brandWidth} %
                    </label>
                    <button
                      className="cursor-pointer text-sm underline disabled:no-underline disabled:text-ink-soft"
                      disabled={manualWidth === null}
                      onClick={() => update({ manualWidth: null })}
                    >
                      Automatische Breite
                    </button>
                  </div>
                  <input
                    id="brand-width"
                    type="range"
                    min={35}
                    max={100}
                    value={brandWidth}
                    className="block w-full cursor-pointer accent-ink"
                    onChange={(e) =>
                      update({ manualWidth: e.target.valueAsNumber })
                    }
                  />
                </div>
              )}
              {middle && (
                <p className="text-sm text-ink-soft">
                  Hohe Fehlerkorrektur und vereinfachte QR-Ecken verbessern die
                  Lesbarkeit. Bei langen Adressen kann die Wortmarke leicht
                  versetzt sein, damit die Orientierungsmuster frei bleiben.
                </p>
              )}
              <fieldset className="py-2">
                <legend className="font-bold">Stil der Wortmarke</legend>
                <div className="flex flex-wrap gap-2 text-sm">
                  {styles.map((name) => (
                    <button
                      key={name}
                      className={button + " aria-pressed:bg-lime"}
                      aria-pressed={name === brandStyle}
                      onClick={() => update({ brandStyle: name })}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-ink-soft">
                  {brandStyle === "Automatisch"
                    ? "Übernimmt Farbe und Rundung der QR-Ecken."
                    : brandStyle === "Original"
                      ? "Gelbe Wortmarke auf DLRG-Rot."
                      : "Wortmarke in der Farbe der QR-Ecken."}
                </p>
              </fieldset>
              {lines.map((line, i) => (
                <input
                  key={i}
                  aria-label={"Zeile " + (i + 1)}
                  className={field}
                  maxLength={28}
                  placeholder={"Zeile " + (i + 1)}
                  value={line}
                  onChange={(e) =>
                    update({
                      lines: lines.map((l, j) =>
                        i === j ? e.target.value : l,
                      ),
                    })
                  }
                />
              ))}
              <p className="text-sm">
                Beide Zeilen leer lassen für die reine Wortmarke.
              </p>
            </div>
          )}
        </section>
        <aside className="rounded-3xl bg-ink p-6 text-white lg:sticky lg:top-6">
          <h2 className="mb-4 text-xl font-black">Vorschau</h2>
          <div
            ref={preview}
            className="relative overflow-hidden rounded-xl bg-white text-ink [&_svg]:h-auto [&_svg]:w-full"
          >
            {code ? (
              <Code
                {...{
                  code,
                  shape,
                  colors,
                  brand,
                  centered,
                  brandStyle,
                  lines,
                  frame,
                  alignmentX,
                  brandWidth,
                }}
              />
            ) : (
              <p className="p-8">
                {url
                  ? "Adresse zu lang. Bitte Kurzlink erstellen."
                  : "Bitte eine gültige Webadresse eingeben."}
              </p>
            )}
          </div>
          <p className="my-4 truncate text-sm" title={target}>
            {target}
          </p>
          {code && (
            <ImageActions
              preview={preview}
              key={JSON.stringify([
                target,
                shape,
                colors,
                brand,
                centered,
                brandStyle,
                lines,
                frame,
                alignmentX,
                brandWidth,
              ])}
            />
          )}
          <p className="mt-4 text-sm">
            Vor dem Druck bitte testen. Helle Farben und filigrane Formen können
            das Scannen erschweren.
          </p>
        </aside>
      </div>
    </main>
  );
}
