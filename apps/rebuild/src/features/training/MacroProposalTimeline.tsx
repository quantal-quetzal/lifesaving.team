import type { MacroRange } from "@/features/training/macroSuggestions";
import { plainDay } from "@/features/training/planningDates";
import type { SeasonHighlight } from "@/features/training/planningModel";

type TimelineMacro = MacroRange & { id?: string };

export function MacroProposalTimeline({
  seasonStart,
  seasonEnd,
  highlights,
  macros,
  selectedIndex,
  onSelect,
}: {
  seasonStart: string;
  seasonEnd: string;
  highlights: SeasonHighlight[];
  macros: TimelineMacro[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  const start = Math.min(
    plainDay(seasonStart),
    ...macros.map((macro) => plainDay(macro.startDate)),
  );
  const end = Math.max(
    plainDay(seasonEnd),
    ...macros.map((macro) => plainDay(macro.endDate)),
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
  const dateLabel = (date: string) =>
    new Intl.DateTimeFormat("de-DE", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(plainDay(date) * 86_400_000);
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs font-bold text-ink-soft">
        <span>
          {dateLabel(seasonStart)} – {dateLabel(seasonEnd)}
        </span>
        <span>{macros.length} Makrozyklen</span>
      </div>
      <div
        className="overflow-x-auto rounded-md border-2 border-ink/20 bg-paper p-3"
        role="region"
        aria-label="Grafischer Makrozyklus-Editor"
        tabIndex={0}
      >
        <div style={{ minWidth: `${Math.max(480, ticks.length * 64)}px` }}>
          <div className="relative mb-1 h-5 text-[10px] font-bold text-ink-soft">
            {ticks.map((tick) => (
              <span
                key={tick.day}
                className="absolute -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${tick.left}%` }}
              >
                {tick.label}
              </span>
            ))}
          </div>
          <div className="relative h-20 rounded border border-ink/20">
            <div
              className="absolute inset-y-0 border-x border-dashed border-ink/40 bg-lime/20"
              style={position(seasonStart, seasonEnd)}
              title="Saison"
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
              const left =
                ((plainDay(highlight.startDate) - start) / span) * 100;
              const width = Math.max(
                0.7,
                ((plainDay(highlight.endDate) -
                  plainDay(highlight.startDate) +
                  1) /
                  span) *
                  100,
              );
              return (
                <i
                  key={`${highlight.title}-${index}`}
                  aria-hidden="true"
                  title={`${highlight.title} · ${highlight.startDate} – ${highlight.endDate}`}
                  className="pointer-events-none absolute top-0 z-10 h-20 border-l-2 border-coral"
                  style={{ left: `${left}%`, width: `${width}%` }}
                />
              );
            })}
            {macros.map((macro, index) => (
              <button
                key={macro.id ?? index}
                type="button"
                aria-pressed={selectedIndex === index}
                aria-label={`Makrozyklus ${index + 1}, ${macro.startDate} bis ${macro.endDate}`}
                onClick={() => onSelect(index)}
                className={`absolute top-7 h-10 overflow-hidden rounded border-2 border-ink px-2 text-left text-xs font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${selectedIndex === index ? "bg-lime" : "bg-white hover:bg-lime/50"}`}
                style={position(macro.startDate, macro.endDate)}
                title={`Makrozyklus ${index + 1} · ${macro.startDate} – ${macro.endDate}`}
              >
                Makrozyklus {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-ink-soft">
        <span>
          <i className="mr-1 inline-block h-3 w-3 border border-ink bg-lime/30" />
          Saison
        </span>
        <span>
          <i className="mr-1 inline-block h-3 w-3 border-l-2 border-coral" />
          Highlight
        </span>
        <span>
          <i className="mr-1 inline-block h-3 w-3 border border-ink bg-white" />
          Makrozyklus
        </span>
      </div>
    </div>
  );
}
