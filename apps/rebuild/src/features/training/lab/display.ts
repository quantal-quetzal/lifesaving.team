import type { Recommendation } from "../load/week";
import { type Pattern } from "../load/profiles";
import type { Role, Stage } from "../load/rules";
import type { profileSteps } from "../load/model";
import type { MesocycleType } from "../seasonPeriodization";

export type Phase = ReturnType<typeof profileSteps>;
export const stages: Record<Stage, string> = {
  GLT: "Grundlagentraining",
  ABT: "Aufbautraining",
  AST: "Anschlusstraining",
  HLT: "Hochleistungstraining",
};
export const phases: Record<MesocycleType, string> = {
  INTRODUCTION: "EZ · Einleitung",
  BASE: "GZ · Grundlage",
  PREPARATION: "VZ · Vorbereitung",
  COMPETITION: "WZ · Wettkampf",
  TRANSITION: "ÜZ · Übergang",
};
export const patterns: Record<Pattern, string> = {
  pyramidal: "Pyramidal",
  threshold: "Schwellenorientiert",
  polarized: "Polarisiert",
  recovery: "Regenerativ",
};
export const roles: Record<Role, string> = {
  easy: "Grundlage",
  focus: "Schwerpunkt",
  medium: "Ergänzung",
  speed: "Sprint",
  sa: "Schnelligkeitsausdauer",
};
export const num = (v: number) =>
  v.toLocaleString("de-DE", { maximumFractionDigits: 2 });
export const pct = (v: number) => num(v * 100) + " %";
export const zoneNames = [
  "",
  "Regeneration",
  "Extensive Grundlage",
  "Intensive aerobe Grundlage",
  "Übergangsbereich",
  "Hohe aerobe Intensität",
  "Wettkampfspezifische Ausdauer",
  "Schnelligkeitsausdauer",
  "Schnelligkeit",
];

export function shiftLabel(
  shift: NonNullable<Recommendation["shift"]>,
  other: string,
) {
  const { incoming, outgoing } = shift;
  if (incoming && outgoing)
    return `BZ ${incoming} gegen BZ ${outgoing} getauscht mit ${other}`;
  return `BZ ${incoming ?? outgoing} ${incoming ? "von" : "auf"} ${other} verschoben`;
}
