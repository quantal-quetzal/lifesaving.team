import { distanceLabel } from "./seasonPeriodization";
import { displayEvents } from "./holidayDisplay";
import { monthStarts } from "./planningDates";
import { EventStrip } from "./EventStrip";
import { seasonEvents, eventName } from "./seasonEvents";
import { createPortal } from "react-dom";
import { dateLabel, isoWeekLabel, plainDay } from "./planningDates";
import {
  labelPlanNode,
  phaseLabel,
  phaseNames,
  type PlanNode,
} from "./planningModel";
import "./seasonPrint.css";

const colors = {
  INTRODUCTION: "#d5ecff",
  BASE: "#def6a2",
  PREPARATION: "#aff23f",
  COMPETITION: "#ff997d",
  TRANSITION: "#e0e3e8",
};
const short = (date: string) => date.slice(8) + "." + date.slice(5, 7) + ".";
const span = (n: PlanNode) => plainDay(n.endDate) - plainDay(n.startDate) + 1;
const offset = (parent: PlanNode, date: string, center = false) =>
  (100 * (plainDay(date) - plainDay(parent.startDate) + (center ? 0.5 : 0))) /
    span(parent) +
  "%";
function position(parent: PlanNode, child: PlanNode) {
  return {
    left: offset(parent, child.startDate),
    width: (100 * span(child)) / span(parent) + "%",
  };
}
function MonthScale({
  range,
  months,
  scale,
}: {
  range: PlanNode;
  months: string[];
  scale: number;
}) {
  const starts = [
    range.startDate,
    ...months.filter((d) => d > range.startDate && d <= range.endDate),
  ];
  return (
    <div
      className="sp-year"
      style={{ width: (100 * span(range)) / scale + "%" }}
    >
      {starts.map((date, i) => {
        const days =
          (starts[i + 1]
            ? plainDay(starts[i + 1])
            : plainDay(range.endDate) + 1) - plainDay(date);
        return (
          <span
            key={date}
            style={{
              left: offset(range, date),
              width: (100 * days) / span(range) + "%",
            }}
          >
            {days / scale > 0.035 ? dateLabel(date).split(" ")[1] : ""}
          </span>
        );
      })}
    </div>
  );
}
export function SeasonPrint({
  groupName,
  season,
  nodes,
}: {
  groupName: string;
  season: PlanNode;
  nodes: PlanNode[];
}) {
  const macros = nodes.filter((n) => n.kind === "MACRO");
  const longest = Math.max(1, ...macros.map(span));
  const pages = Math.max(1, Math.ceil(macros.length / 4));
  const size = Math.ceil(macros.length / pages);
  const months = monthStarts({ start: season.startDate, end: season.endDate });
  const events = displayEvents(
    seasonEvents(season),
    season.holidayState,
    {
      start: season.startDate,
      end: season.endDate,
    },
    season.publicHolidayState,
  );
  return createPortal(
    <div className="season-print">
      {Array.from({ length: pages }, (_, i) => (
        <article key={i}>
          <header>
            <div>
              <b>{groupName}</b>
              <h1>{labelPlanNode(season, nodes)}</h1>
            </div>
            <div style={{ textAlign: "right" }}>
              <b>
                {dateLabel(season.startDate)} – {dateLabel(season.endDate)}
              </b>
              <p>
                {[
                  season.trainingStage,
                  distanceLabel(season.distanceProfile),
                  Math.ceil(span(season) / 7) + " Wochen",
                  macros.length + " Makrozyklen",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </header>
          <MonthScale range={season} months={months} scale={span(season)} />
          <div className="sp-track">
            {macros.map((m, k) => (
              <strong key={m.id} style={position(season, m)}>
                M{k + 1}
              </strong>
            ))}
            {Array.from(
              new Set([
                ...(season.highlights ?? []).map((h) => h.date),
                ...macros.flatMap((m) =>
                  m.highlightDate ? [m.highlightDate] : [],
                ),
              ]),
            ).map((date) => (
              <i key={date} style={{ left: offset(season, date, true) }} />
            ))}
          </div>
          <div className="sp-key">
            {Object.entries(colors).map(([type, c]) => (
              <span key={type}>
                <em style={{ background: c }} />
                {phaseLabel(type as keyof typeof colors)} ·{" "}
                {phaseNames[type as keyof typeof colors]}
              </span>
            ))}
          </div>
          <section
            style={{
              gridTemplateRows: size ? "repeat(" + size + ",1fr)" : undefined,
              gridTemplateColumns: !size
                ? "repeat(2,minmax(0,1fr))"
                : undefined,
            }}
          >
            {macros.slice(i * size, (i + 1) * size).map((m, k) => {
              const range = { start: m.startDate, end: m.endDate };
              const phases = nodes.filter((n) => n.parentId === m.id);
              return (
                <div className="sp-cycle" key={m.id}>
                  <div className="sp-title">
                    <b>Makro {i * size + k + 1}</b>
                    <span>
                      {short(m.startDate)} – {short(m.endDate)}
                    </span>
                  </div>
                  <div style={{ width: (100 * span(m)) / longest + "%" }}>
                    <EventStrip
                      range={range}
                      events={events}
                      minWidth={(1040 * span(m)) / longest}
                      print
                    />
                  </div>
                  <MonthScale range={m} months={months} scale={longest} />
                  <div
                    className="sp-phases"
                    style={{ width: (100 * span(m)) / longest + "%" }}
                  >
                    {phases.map((p) => {
                      const weeks = nodes.filter((n) => n.parentId === p.id);
                      return (
                        <div
                          key={p.id}
                          style={{
                            ...position(m, p),
                            background: p.mesocycleType
                              ? colors[p.mesocycleType]
                              : "#eef2f5",
                          }}
                        >
                          <b>{labelPlanNode(p, nodes)}</b>
                          {span(p) > 10 && (
                            <small>
                              {short(p.startDate)} – {short(p.endDate)}
                            </small>
                          )}
                          <div className="sp-weeks">
                            {weeks.map((w) => (
                              <span key={w.id} style={position(p, w)}>
                                {isoWeekLabel(w.startDate).slice(3, 5)}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {months
                      .filter((d) => d > m.startDate && d <= m.endDate)
                      .map((date) => (
                        <i
                          className="sp-boundary"
                          key={date}
                          style={{ left: offset(m, date) }}
                        />
                      ))}
                    {m.highlightDate && (
                      <i
                        className="sp-race"
                        style={{ left: offset(m, m.highlightDate, true) }}
                      />
                    )}
                    {!phases.length && <p>Phasen offen</p>}
                  </div>
                </div>
              );
            })}
            {!macros.length &&
              events.map((h, i) => (
                <p key={i}>
                  {dateLabel(h.date)} · {eventName(h)}
                </p>
              ))}
          </section>
          <footer>
            <span>
              ◆ Hauptwettkampf · Zahlen unter den Phasen = Kalenderwochen{" "}
              {season.publicHolidayState && (
                <span style={{ color: "#086554" }}>
                  {" "}
                  · Feiertage {season.publicHolidayState}
                </span>
              )}
              {season.holidayState && (
                <span style={{ color: "#295ea1" }}>
                  {" "}
                  · Schulferien {season.holidayState} · OpenHolidays API (ODbL)
                </span>
              )}
            </span>
            <span className="sp-credit">
              lifesaving.team - Felix Gehring, 2027
            </span>
            <b>
              {i + 1} / {pages}
            </b>
          </footer>
        </article>
      ))}
    </div>,
    document.body,
  );
}
