import type { Doc } from "../../../convex/_generated/dataModel";
import type { Timing } from "./weekModel";
import {
  type MaterialNames,
  materials,
  objectives,
  contents,
  methods,
  legacyId,
} from "./catalog";
export type Venue = Doc<"trainingVenues">;
export type SlotPreference = NonNullable<
  Doc<"trainingLibraries">["slotPreferences"]
>[number];
export type Preferences = SlotPreference["values"];
export type Stock = Exclude<Timing["materials"], undefined | string>;
export function validStock(items: Timing["materials"]) {
  return (
    !Array.isArray(items) ||
    (new Set(items.map((i) => i.id)).size === items.length &&
      items.every(
        (i) =>
          i.quantity === undefined ||
          (Number.isSafeInteger(i.quantity) && i.quantity > 0),
      ))
  );
}
export function stockLabel(
  stock: Timing["materials"],
  names: MaterialNames = materials,
) {
  if (stock === undefined) return "";
  if (stock === "unknown") return "Unbekannt";
  return (
    stock
      .map(
        (i) =>
          (i.quantity ? i.quantity + " × " : "") +
          (names[i.id] ?? i.id) +
          (i.brought ? " (mitgebracht)" : ""),
      )
      .join(", ") || "Kein Material"
  );
}
export function preferenceLabels(
  p: Preferences,
  names: MaterialNames = materials,
) {
  return [
    ...(p.objectives ?? []).map((id) => objectives[id]),
    ...(p.contents ?? []).map((id) => contents[id]),
    ...(p.methods ?? []).map((id) => methods[id]),
    ...(p.materials ?? []).map((id) => names[id] ?? id),
    ...(p.avoidContents ?? []).map((id) => "Weniger " + contents[id]),
    ...(p.avoidMethods ?? []).map((id) => "Weniger " + methods[id]),
    p.minimalChanges && "Wenig Materialwechsel",
    p.simpleSetup && "Einfacher Aufbau",
  ].filter(Boolean);
}
export function resolveTrainingContext(
  session: Timing & { sourceSlot?: string },
  venues: Venue[] = [],
  preferences: SlotPreference[] = [],
) {
  const venue = venues.find((v) => v._id === session.venueId);
  const water = session.activity === "Wasser";
  const stock =
    session.materials ??
    session.equipment?.split(",").flatMap((name) => {
      const id = legacyId(materials, name);
      return id ? [{ id }] : [];
    });
  const explicit =
    preferences.find((p) => p.slotId === session.sourceSlot)?.values ?? {};
  return {
    constraints: {
      activity: session.activity,
      time: session.time,
      minutes: session.minutes,
      location: venue?.name ?? session.location,
      occupancy: water ? session.occupancy : undefined,
    },
    resources: {
      poolMeters:
        water && !session.poolUnknown
          ? (session.poolMeters ?? venue?.poolMeters)
          : undefined,
      lanes: water ? session.lanes : undefined,
      materials: stock,
    },
    explicit,
    learned: [],
    targets: session.targets ?? {},
    calculatedObjectives: [],
    load: undefined,
  };
}
export function validLanes(n?: number) {
  return n === undefined || (Number.isSafeInteger(n) && n >= 0);
}
