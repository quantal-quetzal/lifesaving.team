export const landesverbaende = [
  "Baden",
  "Bayern",
  "Berlin",
  "Brandenburg",
  "Bremen",
  "Hamburg",
  "Hessen",
  "Niedersachsen",
  "Nordrhein",
  "Rheinland-Pfalz",
  "Saar",
  "Sachsen",
  "Sachsen-Anhalt",
  "Schleswig-Holstein",
  "Thüringen",
  "Westfalen",
  "Württemberg",
] as const;

export type Landesverband = (typeof landesverbaende)[number];
