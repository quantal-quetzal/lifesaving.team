import qr from "qrcode-generator";

// Finder radii are in module tenths. Motifs share a 10 × 10 viewBox.
const circle = "M5 0a5 5 0 1 1 0 10a5 5 0 1 1 0-10Z";
const leaf = "M0 5C0 1.8 2 0 5 0H10V5C10 8.2 8 10 5 10H0Z";
const egg =
  "M5 0C7.6 0 9.3 3.8 9.3 5.9C9.3 11.4.7 11.4.7 5.9C.7 3.8 2.4 0 5 0Z";
const ice = "M2 0H8L10 2V8L8 10H2L0 8V2Z";
function rosette(petals: number, depth: number) {
  const point = (angle: number, r: number) =>
    [5 + Math.cos(angle) * r, 5 + Math.sin(angle) * r]
      .map((v) => v.toFixed(2))
      .join(" ");
  const step = (2 * Math.PI) / petals;
  let path = "M" + point(-step / 2, 5 - depth);
  for (let i = 0; i < petals; i++) {
    const a = i * step;
    const r = (20 / Math.cos(step / 2) - (5 - depth)) / 3;
    path +=
      "C" +
      point(a - step / 2, r) +
      " " +
      point(a + step / 2, r) +
      " " +
      point(a + step / 2, 5 - depth);
  }
  return path + "Z";
}
export const shapes = {
  Eckig: { radius: 0, core: "M0 0H10V10H0Z" },
  Abgerundet: {
    radius: 19,
    core: "M3 0H7Q10 0 10 3V7Q10 10 7 10H3Q0 10 0 7V3Q0 0 3 0Z",
  },
  Rund: { radius: 31, core: circle },
  Expressive: { radius: 23, core: rosette(8, 1.1) },
  Weihnachten: {
    radius: 12,
    core: "M5 -.25L9.8 3.8H8.3L10 6.2H8L10 9.2H6.8V10H3.2V9.2H0L2 6.2H0L1.7 3.8H.2Z",
  },
  Ostern: { radius: 26, core: egg },
  Sommer: { radius: 29, core: rosette(12, 0.85) },
  Herbst: { radius: 18, core: leaf },
  Frühling: { radius: 22, core: rosette(8, 1.15) },
  Winter: { radius: 17, core: ice },
};
export type Shape = keyof typeof shapes;
export function matrix(url: string, centered = false) {
  if (!url) return null;
  try {
    const code = qr(centered && url.length <= 34 ? 4 : 0, centered ? "H" : "Q");
    code.addData(url);
    code.make();
    return code;
  } catch {
    return null;
  }
}

// Keep narrow gaps between dots and flower stems.
export function moduleTransform(shape: Shape) {
  switch (shape) {
    case "Frühling":
      return "translate(.4 0) scale(.92 1)";
    case "Rund":
      return "translate(.5 .5) scale(.9)";
    default:
      return undefined;
  }
}

type Occupied = (x: number, y: number) => boolean;

// Only round exposed corners. Adjacent modules share their full edge.
function tile(a: number, b: number, c: number, d: number) {
  return `M${a} 0H${10 - b}Q10 0 10 ${b}V${10 - c}Q10 10 ${10 - c} 10H${d}Q0 10 0 ${10 - d}V${a}Q0 0 ${a} 0Z`;
}
export function modulePath(
  shape: Shape,
  x: number,
  y: number,
  occupied: Occupied,
) {
  const left = occupied(x - 1, y),
    right = occupied(x + 1, y),
    up = occupied(x, y - 1),
    down = occupied(x, y + 1);
  const isolated = !(left || right || up || down);
  const connected = (r: number) =>
    tile(
      left || up ? 0 : r,
      right || up ? 0 : r,
      right || down ? 0 : r,
      left || down ? 0 : r,
    );
  switch (shape) {
    case "Eckig":
      return shapes.Eckig.core;
    case "Abgerundet":
      return connected(4.5);
    case "Rund":
      return shapes.Rund.core;
    case "Expressive":
      if (isolated) return shapes.Expressive.core;
      if (!up && !down)
        return tile(left ? 0 : 5, right ? 0 : 5, right ? 0 : 5, left ? 0 : 5);
      if (!left && !right)
        return tile(up ? 0 : 5, up ? 0 : 5, down ? 0 : 5, down ? 0 : 5);
      return tile(1, 5, 1, 5);
    case "Weihnachten":
      return isolated ? shapes.Weihnachten.core : connected(2);
    case "Ostern":
      return shapes.Ostern.core;
    case "Sommer":
      return isolated
        ? shapes.Sommer.core
        : tile(left ? 0 : 5, right ? 0 : 5, right ? 0 : 5, left ? 0 : 5);
    case "Herbst":
      return (x + y) % 2 ? shapes.Herbst.core : tile(0, 5, 0, 5);
    case "Frühling":
      return isolated
        ? shapes.Frühling.core
        : tile(up ? 0 : 5, up ? 0 : 5, down ? 0 : 5, down ? 0 : 5);
    case "Winter":
      return isolated
        ? shapes.Winter.core
        : "M1.8 0H8.2L10 1.8V8.2L8.2 10H1.8L0 8.2V1.8Z";
  }
}

// Reserve whole modules, leaving a white gutter around the mark. When a
// central alignment pattern is present use the nearest free band of rows.
export function logoSpace(n: number, alignment: Set<number>) {
  const mid = (n - 1) / 2;
  const halfWidth = Math.floor(n * 0.18);
  const halfHeight = Math.min(6, Math.ceil(halfWidth * 0.28));
  const rows = 2 * halfHeight + 1;
  for (let offset = 0; offset < mid; offset++) {
    for (const center of [mid + offset, mid - offset]) {
      const top = center - halfHeight;
      if (top < 9 || top + rows > n - 9) continue;
      if (
        Array.from({ length: rows }, (_, i) => alignment.has(top + i)).some(
          Boolean,
        )
      )
        continue;
      return { center, halfWidth, halfHeight };
    }
  }
  throw new Error("Kein Platz für die Wortmarke");
}
