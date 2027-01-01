import { modulePath, moduleTransform, shapes, type Shape } from "./matrix";

export function Finder({
  shape,
  centered = false,
}: {
  shape: Shape;
  centered?: boolean;
}) {
  const simplified = centered && shape !== "Eckig" && shape !== "Rund";
  const { radius, core } = simplified ? shapes.Abgerundet : shapes[shape];
  // Keep the 1:1:3:1:1 finder cross-section intact at small sizes.
  const safeCore = ["Weihnachten", "Ostern", "Frühling", "Expressive"].includes(
    shape,
  )
    ? shapes.Abgerundet.core
    : core;
  return (
    <>
      <rect
        x={5}
        y={5}
        width={60}
        height={60}
        rx={Math.max(0, radius - 5)}
        fill="none"
        stroke="currentColor"
        strokeWidth={10}
      />
      <path
        transform="translate(20 20) scale(3)"
        d={safeCore}
        fill="currentColor"
      />
    </>
  );
}

const sample = ["1011", "1101", "0011", "1010", "1110", "0101", "1101"];
export function StyleSample({
  shape,
  centered,
}: {
  shape: Shape;
  centered: boolean;
}) {
  const occupied = (x: number, y: number) => sample[y]?.[x] === "1";
  return (
    <svg
      aria-hidden="true"
      viewBox="-1 -1 122 72"
      className="mx-auto mb-2 w-16 max-w-[85%]"
    >
      <Finder shape={shape} centered={centered} />
      <g fill="currentColor">
        {sample.map((row, y) =>
          row
            .split("")
            .map(
              (cell, x) =>
                cell === "1" && (
                  <path
                    key={x}
                    transform={`translate(${80 + x * 10} ${y * 10}) ${moduleTransform(shape) ?? ""}`}
                    d={modulePath(shape, x, y, occupied)}
                  />
                ),
            ),
        )}
      </g>
    </svg>
  );
}
