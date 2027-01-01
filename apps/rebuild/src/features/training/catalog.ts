export const venueTypes = {
  pool: "Schwimmbad",
  openWater: "Freiwasser",
  gym: "Sporthalle",
  other: "Sonstige",
};
export function keys<T extends Record<string, string>>(catalog: T) {
  return Object.keys(catalog) as [keyof T & string, ...(keyof T & string)[]];
}

export const focusLabels = {
  A: "Ausdauer",
  SA: "Schnelligkeitsausdauer",
  S: "Schnelligkeit",
  KA: "Kraftausdauer",
};
export type Focus = keyof typeof focusLabels;
