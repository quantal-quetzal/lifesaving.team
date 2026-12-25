export const materials = {
  fins: "Flossen",
  raceFins: "Wettkampfflossen",
  board: "Schwimmbrett",
  pullBuoy: "Pullbuoy",
  paddles: "Paddles",
  snorkel: "Schnorchel",
  resistanceBelt: "Widerstandsgürtel",
  manikin: "Rettungspuppe",
  rescueTube: "Gurtretter",
  obstacle: "Hindernis",
  ring: "Tauchring",
};
export const conditioning = {
  aerobic: "Aerobe Ausdauer",
  anaerobic: "Anaerobe Ausdauer",
  speed: "Schnelligkeit",
  speedEndurance: "Schnelligkeitsausdauer",
  strengthEndurance: "Kraftausdauer",
  maxStrength: "Maximalkraft",
  power: "Schnellkraft",
  mobility: "Beweglichkeit",
  recovery: "Erholung",
};
export const technical = {
  technique: "Technik",
  bodyPosition: "Wasserlage",
  propulsion: "Antrieb",
  coordination: "Koordination",
  breathing: "Atmung",
  start: "Start",
  turn: "Wende",
  manikinPickup: "Puppenaufnahme",
  manikinExchange: "Puppenübergabe",
  tubePickup: "Gurtretteraufnahme",
  obstacleDive: "Hindernisunterquerung",
};
export const objectives = { ...conditioning, ...technical };
export const contents = {
  crawl: "Kraulschwimmen",
  breaststroke: "Brustschwimmen",
  backstroke: "Rückenschwimmen",
  butterfly: "Schmetterlingsschwimmen",
  medley: "Lagenschwimmen",
  kick: "Beinarbeit",
  arms: "Armarbeit",
  finSwim: "Flossenschwimmen",
  carry: "Puppenschleppen",
  tubeSwim: "Gurtretterschwimmen",
  obstacleSwim: "Hindernisschwimmen",
  sprints: "Kurze Sprintserien",
  rescueCombination: "Rettungssport-Kombinationen",
  warmup: "Einschwimmen",
  cooldown: "Ausschwimmen",
};
export const methods = {
  continuous: "Dauermethode",
  extensive: "Extensive Intervallmethode",
  intensive: "Intensive Intervallmethode",
  repetition: "Wiederholungsmethode",
  race: "Wettkampfmethode",
  interval: "Intervall",
  progressive: "Steigerung",
  drill: "Technikserie",
};
export const venueTypes = {
  pool: "Schwimmbad",
  openWater: "Freiwasser",
  gym: "Sporthalle",
  other: "Sonstige",
};
export function keys<T extends Record<string, string>>(catalog: T) {
  return Object.keys(catalog) as [keyof T & string, ...(keyof T & string)[]];
}
export function legacyId<T extends Record<string, string>>(
  catalog: T,
  value: string,
) {
  const name = value.trim().toLowerCase();
  return keys(catalog).find(
    (id) =>
      catalog[id].toLowerCase() === name ||
      id.toLowerCase() === name ||
      (Object.is(catalog, materials) &&
        ((name === "puppe" && id === "manikin") ||
          (name === "brett" && id === "board"))) ||
      (Object.is(catalog, objectives) &&
        name === "ausdauer" &&
        id === "aerobic"),
  );
}

export type MaterialNames = Record<string, string>;
export type MaterialCatalog = {
  all: MaterialNames;
  active: MaterialNames;
  available: MaterialNames;
};
export function materialCatalog(
  changes: {
    _id: string;
    standard?: string;
    name: string;
    archived: boolean;
  }[],
  hidden: string[] = [],
): MaterialCatalog {
  const all: MaterialNames = { ...materials };
  const active: MaterialNames = { ...materials };
  for (const item of changes) {
    const id = item.standard ?? "custom-" + item._id;
    all[id] = item.name;
    if (item.archived) delete active[id];
    else active[id] = item.name;
  }
  const available = { ...active };
  for (const id of hidden) delete available[id];
  return { all, active, available };
}

export function materialLabels(catalog: MaterialCatalog): MaterialNames {
  return Object.fromEntries(
    Object.entries(catalog.all).map(([id, name]) => [
      id,
      !Object.hasOwn(catalog.active, id)
        ? name + " (inaktiv)"
        : !Object.hasOwn(catalog.available, id)
          ? name + " (ausgeblendet)"
          : name,
    ]),
  );
}
