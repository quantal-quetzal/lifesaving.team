import { dateLabel, plainDay } from "./planningDates";
import type { SeasonHighlight } from "./planningModel";

export function CycleTimeline({
  startDate,
  endDate,
  highlights = [],
  cycles,
  selectedIndex,
  onSelect,
}: {
  startDate: string;
  endDate: string;
  highlights?: SeasonHighlight[];
  cycles: { startDate: string; endDate: string; label: string }[];
  selectedIndex?: number;
  onSelect: (index: number) => void;
}) {
  const start = Math.min(
    plainDay(startDate),
    ...cycles.map((macro) => plainDay(macro.startDate)),
  );
  const end = Math.max(
    plainDay(endDate),
    ...cycles.map((macro) => plainDay(macro.endDate)),
  );
  const span = Math.max(1, end - start + 1);
  const cursor = new Date(start * 86_400_000);
  cursor.setUTCDate(1);
  const ticks: { day: number; left: number; label: string }[] = [];
  while (cursor.getTime() / 86_400_000 <= end) {
    const monthStart = cursor.getTime() / 86_400_000;
    ticks.push({
      day: monthStart,
      left: ((Math.max(start, monthStart) - start) / span) * 100,
      label: new Intl.DateTimeFormat("de-DE", {
        month: "short",
        year: "2-digit",
        timeZone: "UTC",
      }).format(cursor),
    });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  const position = (from: string, to: string) => ({
    left: `${((plainDay(from) - start) / span) * 100}%`,
    width: `${Math.max(1, ((plainDay(to) - plainDay(from) + 1) / span) * 100)}%`,
  });
  return (
    <div className="min-w-0 max-w-full space-y-2">
      <div
        className="min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-md border-2 border-ink/20 bg-paper p-2"
        role="region"
        aria-label="Planungszeitachse"
        tabIndex={0}
      >
        <div style={{ minWidth: `${Math.max(480, ticks.length * 64)}px` }}>
          <div className="relative mb-1 h-5 text-[10px] font-bold text-ink-soft">
            {ticks.map((tick) => (
              <span
                key={tick.day}
                className="absolute whitespace-nowrap"
                style={{ left: `min(${tick.left}%, 100% - 3rem)` }}
              >
                {tick.label}
              </span>
            ))}
          </div>
          <div className="relative h-20 rounded border border-ink/20">
            <div
              className="absolute inset-y-0 border-x border-dashed border-ink/40 bg-lime/20"
              style={position(startDate, endDate)}
              title="Zeitraum"
            />
            {ticks.map((tick) => (
              <i
                key={tick.day}
                aria-hidden="true"
                className="absolute inset-y-0 border-l border-ink/10"
                style={{ left: `${tick.left}%` }}
              />
            ))}
            {highlights.map((highlight, index) => {
              const left = ((plainDay(highlight.date) - start) / span) * 100;
              return (
                <i
                  key={`${highlight.title}-${index}`}
                  aria-hidden="true"
                  title={`${highlight.title} · ${highlight.date}`}
                  className="pointer-events-none absolute top-0 z-10 h-20 border-l-2 border-coral"
                  style={{ left: `${left}%` }}
                />
              );
            })}
            {cycles.map((macro, index) => (
              <button
                key={index}
                type="button"
                aria-pressed={
                  selectedIndex === undefined
                    ? undefined
                    : selectedIndex === index
                }
                aria-label={`${macro.label}, ${dateLabel(macro.startDate)} bis ${dateLabel(macro.endDate)}`}
                onClick={() => onSelect(index)}
                className={`absolute top-7 h-10 overflow-hidden rounded border-2 border-ink px-2 text-left text-xs font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${selectedIndex === index ? "bg-lime" : "bg-white hover:bg-lime/50"}`}
                style={position(macro.startDate, macro.endDate)}
                title={`${macro.label} · ${dateLabel(macro.startDate)} – ${dateLabel(macro.endDate)}`}
              >
                {macro.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
