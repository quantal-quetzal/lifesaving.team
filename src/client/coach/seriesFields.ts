// Match the original ranges first. Removing one marker must never turn the
// remaining text into a different marker (e.g. "P. BZ3 20 s").
const unit = String.raw`\d+(?:[.,]\d+)?\s*(?:min(?:uten?)?|sek(?:unden?)?\.?|s|[″"”]|[′'’]{1,2})`;
const duration = String.raw`(?:\d*:[0-5]\d(?:\s*min\b)?|${unit})`;
const start = String.raw`(?<![^\s,;·(])`;
const end = String.raw`(?=$|[\s,;·)]|\.(?:\s|$))`;
const restLabel = String.raw`(?:pause|p\.?)`;
const rest = new RegExp(
  String.raw`${start}(?:${restLabel}\s*[:=]?\s*(${duration})|(${duration})\s*${restLabel})${end}`,
  "gi",
);
const departure = new RegExp(
  String.raw`${start}(?:@\s*|ab(?:gang(?:szeit)?)?\.?\s*[:=]?\s*|auf\s+)(${duration})${end}`,
  "gi",
);
const zone = new RegExp(
  String.raw`${start}(?:bz|belastungszone)\s*[:=–-]?\s*([1-8])${end}(?!\s*(?:[-–/+]|bis\b|oder\b))`,
  "gi",
);
const intensity =
  /(?<![^\s,;·])(GA\s*[12]|EB|WSA|SA|ReKom|weiß|gelb|grün|blau|rot)(?=$|\s*[,;·]|\.(?:\s|$))/gi;

export function seriesFields(source: string) {
  // Leave Markdown code spans and links intact.
  const masked = source.replace(/`[^`]*`|\[[^\]]*\]\([^)]*\)/g, (part) =>
    "_".repeat(part.length),
  );
  const spans: { start: number; end: number }[] = [];
  function single(pattern: RegExp, standalone = false) {
    const matches = Array.from(masked.matchAll(pattern)).filter(
      (m) => !standalone || /(?:^|[,;·])\s*$/.test(masked.slice(0, m.index)),
    );
    if (matches.length !== 1) return;
    const match = matches[0]!;
    spans.push({ start: match.index, end: match.index + match[0].length });
    return match;
  }
  const zoneMarkers = masked.match(/\b(?:bz|belastungszone)\s*[:=–-]?\s*\d/gi);
  const bz = zoneMarkers?.length === 1 ? single(zone) : undefined;
  const effort = single(intensity, true);
  const pause = single(rest);
  const sendoff = single(departure);
  // Overlapping timing expressions cannot be attributed reliably.
  if (
    pause &&
    sendoff &&
    pause.index < sendoff.index + sendoff[0].length &&
    sendoff.index < pause.index + pause[0].length
  ) {
    return { task: source, zone: "", rest: "" };
  }
  let task = source;
  for (const span of spans.sort((a, b) => b.start - a.start)) {
    const before = task
      .slice(0, span.start)
      .trimEnd()
      .replace(/[,;·]$/, "")
      .trimEnd();
    const after = task.slice(span.end).trimStart();
    if (before.endsWith("(") && after.startsWith(")")) {
      task = before.slice(0, -1).trimEnd() + after.slice(1);
    } else if (!before || before.endsWith("(")) {
      task = before + after.replace(/^[,;·]\s*/, "");
    } else {
      task = before + (!after || /^[,;·.)]/.test(after) ? "" : " ") + after;
    }
  }
  if (spans.length) task = task.trim().replace(/^\.$/, "");
  return {
    task,
    zone: bz?.[1] ?? "",
    rest: pause?.[1] ?? pause?.[2] ?? "",
    ...(pause ? { restNotation: pause[0] } : {}),
    ...(sendoff ? { sendoff: sendoff[1]!, sendoffNotation: sendoff[0] } : {}),
    ...(effort ? { intensity: effort[1]! } : {}),
  };
}
