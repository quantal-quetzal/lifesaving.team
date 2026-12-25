import { createPortal } from "react-dom";
import { dateLabel, isoWeekLabel, plainDay, plainDate } from "./planningDates";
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
function position(parent: PlanNode, child: PlanNode) {
  return {
    left:
      (100 * (plainDay(child.startDate) - plainDay(parent.startDate))) /
        span(parent) +
      "%",
    width: (100 * span(child)) / span(parent) + "%",
  };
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
  const pages = macros.length > 4 ? 2 : 1;
  const size = Math.ceil(macros.length / pages);
  const months: string[] = [];
  for (let d = plainDay(season.startDate); d <= plainDay(season.endDate); d++) {
    const date = plainDate(d);
    if (date === season.startDate || date.endsWith("-01")) months.push(date);
  }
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
                  season.distanceProfile,
                  Math.ceil(span(season) / 7) + " Wochen",
                  macros.length + " Makrozyklen",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </header>
          <div className="sp-year">
            {months.map((m, j) => (
              <span
                key={m}
                style={{
                  flex:
                    plainDay(months[j + 1] ?? season.endDate) -
                    plainDay(m) +
                    (j === months.length - 1 ? 1 : 0),
                }}
              >
                {plainDay(months[j + 1] ?? season.endDate) - plainDay(m) >
                span(season) / 28
                  ? dateLabel(m).split(" ")[1]
                  : ""}
              </span>
            ))}
          </div>
          <div className="sp-track">
            {macros.map((m, k) => (
              <strong key={m.id} style={position(season, m)}>
                M{k + 1}
              </strong>
            ))}
            {season.highlights?.map((h) => (
              <i
                key={h.date}
                style={{
                  left:
                    (100 * (plainDay(h.date) - plainDay(season.startDate))) /
                      span(season) +
                    "%",
                }}
              />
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
          <section style={{ gridTemplateRows: "repeat(" + size + ",1fr)" }}>
            {macros.slice(i * size, (i + 1) * size).map((m, k) => {
              const phases = nodes.filter((n) => n.parentId === m.id);
              const race = season.highlights?.find(
                (h) => h.date === m.highlightDate,
              );
              return (
                <div className="sp-cycle" key={m.id}>
                  <div className="sp-title">
                    <b>Makro {i * size + k + 1}</b>
                    <span>
                      {short(m.startDate)} – {short(m.endDate)}
                    </span>
                    {m.highlightDate && (
                      <strong>
                        ◆ {short(m.highlightDate)}{" "}
                        {race?.title || "Hauptwettkampf"}
                      </strong>
                    )}
                  </div>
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
                    {!phases.length && <p>Phasen offen</p>}
                  </div>
                </div>
              );
            })}
            {!macros.length &&
              season.highlights?.map((h) => (
                <p key={h.date}>
                  {dateLabel(h.date)} · {h.title || "Hauptwettkampf"}
                </p>
              ))}
          </section>
          <footer>
            <span>
              ◆ Hauptwettkampf · Zahlen unter den Phasen = Kalenderwochen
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
