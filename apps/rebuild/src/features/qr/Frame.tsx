export type FrameStyle =
  | "Ohne"
  | "Fein"
  | "Kräftig"
  | "Doppelt"
  | "Ecken"
  | "Punkte";

export function Frame({
  style,
  width,
  height,
  color,
}: {
  style: FrameStyle;
  width: number;
  height: number;
  color: string;
}) {
  if (style === "Ohne") return null;
  const unit = width / 100;
  const line = (inset: number, weight: number) => (
    <rect
      x={inset * unit}
      y={inset * unit}
      width={width - 2 * inset * unit}
      height={height - 2 * inset * unit}
      rx={(8 - inset) * unit}
      strokeWidth={weight * unit}
      strokeDasharray={style === "Punkte" ? `0.01 ${3 * unit}` : undefined}
    />
  );
  return (
    <g stroke={color} fill="none" strokeLinecap="round" aria-label="Rahmen">
      {style === "Ecken" ? (
        [
          [0, 0, 1, 1],
          [width, 0, -1, 1],
          [0, height, 1, -1],
          [width, height, -1, -1],
        ].map(([x, y, sx, sy]) => (
          <path
            key={x + "-" + y}
            transform={`translate(${x} ${y}) scale(${sx * unit} ${sy * unit})`}
            strokeWidth={2.2}
            d="M3 19V9Q3 3 9 3H19"
          />
        ))
      ) : style === "Doppelt" ? (
        <>
          {line(2.4, 1.3)}
          {line(4.5, 0.5)}
        </>
      ) : (
        line(3, style === "Kräftig" ? 3 : style === "Punkte" ? 1.5 : 0.85)
      )}
    </g>
  );
}
