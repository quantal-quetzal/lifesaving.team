import { useEffect, useState } from "react";
import { z } from "zod";
import { shapes, type Shape } from "./matrix";
import { shortCodeLength } from "../../../convex/lib/qrUrl";

export const frames = [
  "Ohne",
  "Fein",
  "Kräftig",
  "Doppelt",
  "Ecken",
  "Punkte",
] as const;
export const styles = ["Automatisch", "Original", "Auf Weiß"] as const;
export const presets = {
  Schwarz: "#000000",
  "DLRG-Rot": "#e30613",
  "DLRG-Blau": "#0069b4",
};
const line = z.string().max(28);
const schema = z.object({
  input: z.string().max(4096).catch("neuenkirchen.dlrg.de"),
  shape: z.enum(Object.keys(shapes) as Shape[]).catch("Abgerundet"),
  colors: z
    .array(z.string().regex(/^#[a-f0-9]{6}$/i))
    .length(3)
    .catch(Array(3).fill(presets["DLRG-Rot"])),
  custom: z.boolean().catch(false),
  brand: z.boolean().catch(true),
  frame: z.enum(frames).catch("Ecken"),
  alignmentX: z.union([z.literal(0), z.literal(0.5), z.literal(1)]).catch(0.5),
  manualWidth: z.number().int().min(35).max(100).nullable().catch(100),
  middle: z.boolean().catch(false),
  brandStyle: z.enum(styles).catch("Auf Weiß"),
  lines: z.array(line).length(2).catch(["Neuenkirchen/", "Wettringen e.V."]),
  shortId: z
    .string()
    .length(shortCodeLength)
    .regex(/^[a-f0-9]+$/)
    .catch(""),
});
type Options = z.infer<typeof schema>;
const defaults = schema.parse({});
function readOptions() {
  const params = new URLSearchParams(location.hash.slice(1));
  const values: Record<string, unknown> = {};
  for (const key of Object.keys(defaults)) {
    const raw = params.get(key);
    if (raw === null) continue;
    if (typeof defaults[key as keyof Options] === "string") values[key] = raw;
    else
      try {
        values[key] = JSON.parse(raw);
      } catch {
        /* Ignore malformed fields individually. */
      }
  }
  return schema.parse(values);
}
export function useQrOptions() {
  const [options, setOptions] = useState(readOptions);
  useEffect(() => {
    function restore() {
      setOptions(readOptions());
    }
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  useEffect(() => {
    const params = new URLSearchParams();
    for (const key of Object.keys(defaults) as (keyof Options)[]) {
      const value = options[key];
      if (JSON.stringify(value) !== JSON.stringify(defaults[key]))
        params.set(
          key,
          typeof value === "string" ? value : JSON.stringify(value),
        );
    }
    const hash = params.size ? "#" + params.toString() : "";
    if (location.hash !== hash)
      history.replaceState(
        history.state,
        "",
        location.pathname + location.search + hash,
      );
  }, [options]);
  function update(patch: Partial<Options>) {
    setOptions((prev) => ({ ...prev, ...patch }));
  }
  return { options, update };
}
