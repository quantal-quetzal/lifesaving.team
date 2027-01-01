import { Frame, type FrameStyle } from "./Frame";
import wordmark from "./wordmark.svg?raw";
import { Finder } from "./Pattern";
import {
  logoSpace,
  shapes,
  modulePath,
  moduleTransform,
  type Shape,
  type matrix,
} from "./matrix";

import { parse, type Font } from "opentype.js";
import fontData from "./univers-55.ttf?inline";

const fontSize = 2.63766;
let univers: Font | undefined;

function getUnivers() {
  if (!univers) {
    const binary = atob(fontData.split(",")[1]);
    univers = parse(Uint8Array.from(binary, (c) => c.charCodeAt(0)).buffer);
  }
  return univers;
}

export function Code({
  code,
  shape,
  colors,
  brand,
  centered,
  brandStyle,
  frame,
  alignmentX,
  brandWidth,
  lines,
}: {
  code: NonNullable<ReturnType<typeof matrix>>;
  shape: Shape;
  colors: string[];
  brand: boolean;
  centered: boolean;
  frame: FrameStyle;
  alignmentX: number;
  brandWidth: number;
  brandStyle: "Automatisch" | "Original" | "Auf Weiß";
  lines: string[];
}) {
  const n = code.getModuleCount();
  const size = (n + 8) * 10;
  const label = lines.some((l) => l.trim());
  const paths = colors.map(() => [] as string[]);
  // Alignment patterns use a regular grid except for the first interval.
  const version = (n - 17) / 4;
  const count = Math.floor(version / 7) + 2;
  const step =
    version === 32 ? 26 : Math.ceil((n - 13) / (2 * (count - 1))) * 2;
  const alignment = new Set<number>();
  if (version > 1) {
    for (let i = 0; i < count; i++) {
      const center = i === 0 ? 6 : n - 7 - (count - 1 - i) * step;
      for (let offset = -2; offset <= 2; offset++)
        alignment.add(center + offset);
    }
  }
  const space = centered ? logoSpace(n, alignment) : null;
  const variants = new Map<string, number>();
  const technical = new Set<string>();
  const occupied = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < n &&
    y < n &&
    (!space ||
      Math.abs(y - space.center) > space.halfHeight ||
      Math.abs(x - (n - 1) / 2) > space.halfWidth) &&
    code.isDark(y, x);
  const modules = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (!occupied(x, y)) continue;
      const finder =
        (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
      if (finder) continue;
      const group = x === 6 || y === 6 ? 2 : 0;
      const px = (x + 4) * 10,
        py = (y + 4) * 10;
      // Three intersections of the alignment grid belong to the large
      // finders instead. Their neighboring data modules keep the chosen style.
      const alignmentCell =
        alignment.has(x) &&
        alignment.has(y) &&
        !((x <= 8 && (y <= 8 || y >= n - 9)) || (x >= n - 9 && y <= 8));
      if (shape !== "Eckig") {
        const path = alignmentCell
          ? modulePath(
              "Abgerundet",
              x,
              y,
              (cx, cy) =>
                alignment.has(cx) && alignment.has(cy) && occupied(cx, cy),
            )
          : group === 2
            ? shapes.Abgerundet.core
            : modulePath(shape, x, y, occupied);
        if (alignmentCell || group === 2) technical.add(path);
        if (!variants.has(path)) variants.set(path, variants.size);
        modules.push(
          <use
            key={y * n + x}
            href={`#module-${variants.get(path)}`}
            x={px}
            y={py}
            fill={colors[group]}
          />,
        );
      } else paths[group].push(`M${px} ${py}h10v10h-10Z`);
    }
  const font = brand && label ? getUnivers() : null;
  const width = font
    ? 45.43 +
      Math.max(...lines.map((line) => font.getAdvanceWidth(line, fontSize))) +
      2.62
    : 44.41;
  const scale = space
    ? Math.min(
        (space.halfWidth * 20 - 4) / width,
        (space.halfHeight * 20 - 4) / 12.407,
      )
    : (n * 10 * brandWidth) / 100 / width;
  // Keep the four-module quiet zone intact. The frame sits entirely outside it.
  const pad = frame === "Ohne" ? 0 : size * 0.06;
  const outer = size + 2 * pad;
  const markX = space
    ? (size - width * scale) / 2
    : 40 + (n * 10 - width * scale) * alignmentX;
  const markY = space
    ? 45 + space.center * 10 - 6.2035 * scale
    : size + Math.max(0, size * 0.08 - 40);
  const height =
    (brand && !space
      ? markY + scale * 12.407 + Math.max(20, size * 0.065)
      : size) +
    2 * pad;
  const original = brandStyle === "Original";
  const ink = original
    ? "#ffed00"
    : brandStyle === "Auf Weiß"
      ? colors[1]
      : "#ffffff";
  const background = original
    ? "#e30613"
    : brandStyle === "Auf Weiß"
      ? "white"
      : colors[1];
  const radius = original ? 0 : (shapes[shape].radius * 12.407) / 70;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={Math.round(outer * 4)}
      height={Math.round(height * 4)}
      viewBox={`0 0 ${outer} ${height}`}
      aria-label="QR-Code"
    >
      <rect width="100%" height="100%" fill="white" />
      <Frame style={frame} width={outer} height={height} color={colors[1]} />
      <g transform={`translate(${pad} ${pad})`}>
        <defs>
          {Array.from(variants, ([path, id]) => (
            <path
              transform={
                technical.has(path) ? undefined : moduleTransform(shape)
              }
              key={id}
              id={`module-${id}`}
              d={path}
            />
          ))}
        </defs>
        {[
          [40, 40],
          [size - 110, 40],
          [40, size - 110],
        ].map(([x, y]) => (
          <g
            key={x + "-" + y}
            color={colors[1]}
            transform={`translate(${x} ${y})`}
          >
            <Finder shape={shape} centered={centered} />
          </g>
        ))}
        {modules}
        {paths.map((path, i) => (
          <path key={i} fill={colors[i]} d={path.join("")} />
        ))}
        {brand && (
          <g
            aria-label="DLRG"
            transform={`translate(${markX} ${markY}) scale(${scale})`}
            fill={ink}
          >
            <rect width={width} height="12.407" rx={radius} fill={background} />
            <g dangerouslySetInnerHTML={{ __html: wordmark }} />
            {font && (
              <>
                <path d="M42.81 2v8.4" stroke={ink} strokeWidth=".38" />
                {lines.map((line, i) => (
                  <path
                    key={i}
                    aria-label={line}
                    d={font
                      .getPath(line, 45.43, 5.33 + i * 3.3, fontSize)
                      .toPathData(4)}
                  />
                ))}
              </>
            )}
          </g>
        )}
      </g>
    </svg>
  );
}
