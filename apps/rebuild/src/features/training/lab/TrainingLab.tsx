import { FocusPicker } from "../FocusPicker";
import { useEffect, useState } from "react";
import { Waves, RotateCcw, ArrowDown, SlidersHorizontal } from "lucide-react";
import { profileSteps, meters, version, validReference } from "../load/model";
import { distribute, type WaterSlot } from "../load/week";
import { proposal } from "../load/series";
import { weekdays, offsetDate } from "../weekModel";
import {
  distanceLabel,
  type MesocycleType,
  type PeriodizationConfig,
} from "../seasonPeriodization";
import { type Stage, sessionShare, rules } from "../load/rules";
import { stages, phases, patterns, pct, type Phase } from "./display";
import { Rulebook, Sources, Trace } from "./Details";
import "./lab.css";

const monday = "2027-01-11";
const sample: WaterSlot[] = [45, 60, 90].map((minutes, i) => ({
  minutes,
  time: "18:00",
  activity: "Wasser",
  location: "",
  id: String(i),
  date: offsetDate(monday, [2, 4, 5][i]),
  objective: "",
}));
const tabs = ["Simulator", "Regelwerk", "Fachliche Grundlagen"];

const sampleDays = ["Mittwoch", "Freitag", "Samstag"];
function Curve({
  weeks,
  index,
  select,
}: {
  weeks: Phase[];
  index: number;
  select: (i: number) => void;
}) {
  const x = (i: number) => ((i + 0.5) * 100) / weeks.length;
  const y = (v: number) => 20 + (1.15 - v) * 98;
  const current = weeks[index].value;
  return (
    <section className="lab-curve" aria-label="Umfang je Planwoche">
      <div className="lab-row">
        <div>
          <small>
            Planwoche {index + 1} von {weeks.length}
          </small>
          <h2>{patterns[current.pattern]}</h2>
        </div>
        <div className="lab-metrics">
          <span>
            <small>Umfang</small>
            <b>{pct(current.volume)}</b>
          </span>
          <span>
            <small>HS bei {rules.shareBaseMinutes} min</small>
            <b>{pct(sessionShare(current.share, rules.shareBaseMinutes))}</b>
          </span>
        </div>
      </div>
      <div className="lab-scroll">
        <div className="lab-plot" style={{ minWidth: weeks.length * 50 }}>
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
            {[0.6, 0.8, 1].map((v) => (
              <line
                key={v}
                x1={0}
                x2={100}
                y1={y(v)}
                y2={y(v)}
                stroke="#ffffff30"
                strokeWidth=".8"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <polyline
              fill="none"
              stroke="#d7f45a"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
              points={weeks
                .map((p, i) => x(i) + "," + y(p.value.volume))
                .join(" ")}
            />
          </svg>
          {weeks.map(({ value: v }, i) => (
            <button
              key={i}
              aria-pressed={i === index}
              aria-label={"Woche " + (i + 1) + ", Umfang " + pct(v.volume)}
              onClick={() => select(i)}
            >
              <span style={{ top: y(v.volume) + "%" }}>
                <strong>{pct(v.volume)}</strong>
              </span>
              W {i + 1}
            </button>
          ))}
        </div>
      </div>
      <small>Woche anklicken · 100 % = reguläre Einheit gleicher Dauer.</small>
    </section>
  );
}

export function TrainingLab() {
  const [tab, setTab] = useState(0);
  const [stage, setStage] = useState<Stage>("ABT");
  const [type, setType] = useState<MesocycleType>("BASE");
  const [distance, setDistance] =
    useState<NonNullable<PeriodizationConfig["distanceProfile"]>>("SPRINT");
  const [count, setCount] = useState(6);
  const [index, setIndex] = useState(3);
  const [pool, setPool] = useState<25 | 50>(25);
  const [race, setRace] = useState(-1);
  const [slots, setSlots] = useState(sample);
  const [selected, setSelected] = useState(1);
  const [metres, setMetres] = useState("1900");
  const [duration, setDuration] = useState("60");
  const ref = {
    distanceMeters: Number(metres),
    durationMinutes: Number(duration),
  };
  const reference = validReference(ref) ? ref : undefined;
  const weeks = Array.from({ length: count }, (_, i) =>
    profileSteps(type, i, count, {
      trainingStage: stage,
      distanceProfile: distance,
    }),
  );
  const phase = weeks[index];
  const week = distribute(
    phase.value,
    slots.map((s) => ({ ...s, poolMeters: pool })),
    race < 0
      ? []
      : [
          {
            kind: "A",
            date: offsetDate(monday, race),
            title: "Beispielwettkampf",
          },
        ],
    reference,
  );
  const rec = week.sessions[selected];
  function update(i: number, change: Partial<WaterSlot>) {
    setSelected(i);
    setSlots(slots.map((s, j) => (i === j ? { ...s, ...change } : s)));
  }
  useEffect(() => {
    const old = document.title;
    document.title = "Trainingsplanung · lifesaving.team";
    return () => {
      document.title = old;
    };
  }, []);
  return (
    <div className="training-lab">
      <header>
        <div className="lab-wrap lab-row">
          <a href="/" className="lab-brand">
            <Waves size={26} />
            lifesaving.team
          </a>
          <nav aria-label="Trainingsplanung">
            {tabs.map((name, i) => (
              <button
                key={name}
                aria-pressed={tab === i}
                onClick={() => setTab(i)}
              >
                {name}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="lab-wrap">
        <div className="lab-row lab-title">
          <div>
            <small>Rettungssport · Modell {version}</small>
            <h1>{tab ? tabs[tab] : "Trainingsplanung"}</h1>
          </div>
          <button
            className="lab-action"
            onClick={() => window.location.reload()}
          >
            <RotateCcw size={15} /> Zurücksetzen
          </button>
        </div>
        {tab === 2 ? (
          <Sources />
        ) : (
          <>
            <div className="lab-top">
              <section className="lab-box lab-controls">
                <h2>
                  <SlidersHorizontal size={18} /> Beispielgruppe
                </h2>
                <div className="lab-fields">
                  <label className="wide">
                    Ausbildungsetappe
                    <select
                      value={stage}
                      onChange={(e) => setStage(e.target.value as Stage)}
                    >
                      {Object.entries(stages).map(([v, name]) => (
                        <option key={v} value={v}>
                          {v} · {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="wide">
                    Distanzprofil
                    <select
                      value={distance}
                      onChange={(e) =>
                        setDistance(e.target.value as typeof distance)
                      }
                    >
                      {(["SPRINT", "MIDDLE", "LONG", "ALLROUND"] as const).map(
                        (d) => (
                          <option key={d} value={d}>
                            {distanceLabel(d)}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                  <label className="wide">
                    Mesozyklus
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as MesocycleType)}
                    >
                      {Object.entries(phases).map(([v, name]) => (
                        <option key={v} value={v}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Wochen
                    <select
                      value={count}
                      onChange={(e) => {
                        setCount(+e.target.value);
                        setIndex(Math.min(index, +e.target.value - 1));
                      }}
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <option key={i}>{i + 1}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Planwoche
                    <select
                      value={index}
                      onChange={(e) => setIndex(+e.target.value)}
                    >
                      {weeks.map((_, i) => (
                        <option key={i} value={i}>
                          {i + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>
              <div className="lab-right">
                <Curve weeks={weeks} index={index} select={setIndex} />
                <div className="lab-fields lab-mini">
                  <label>
                    Referenz (m)
                    <input
                      type="number"
                      min={1}
                      max={100000}
                      placeholder="Offen"
                      value={metres}
                      onChange={(e) => setMetres(e.target.value)}
                    />
                  </label>
                  <label>
                    Referenz (min)
                    <input
                      type="number"
                      min={1}
                      max={1440}
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                    />
                  </label>
                  <label>
                    Bahnlänge
                    <select
                      value={pool}
                      onChange={(e) =>
                        setPool(e.target.value === "50" ? 50 : 25)
                      }
                    >
                      {[25, 50].map((n) => (
                        <option value={n} key={n}>
                          {n} m
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Wettkampf
                    <select
                      value={race}
                      onChange={(e) => setRace(+e.target.value)}
                    >
                      <option value={-1}>Keiner</option>
                      {weekdays.map((d, i) => (
                        <option key={d} value={i}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            </div>
            {!reference && (
              <p role="status">
                Für konkrete Wiederholungen eine gültige Referenz oder ein
                manuelles Meterziel eintragen.
              </p>
            )}
            {phase.value.feedback.length > 0 && (
              <p>
                Bestandsprofil mit einer Basisserie. Die etappenspezifischen
                Kombinationen gelten für Rettungssport (Sprint).
              </p>
            )}
            {tab === 1 ? (
              <Rulebook phase={phase} rec={rec} />
            ) : (
              <>
                <div className="lab-row lab-week">
                  <h2>Woche {index + 1} · Drei Einheiten</h2>
                  <b>
                    {week.minutes} min{" "}
                    {week.total !== undefined && " · " + meters(week.total)}
                  </b>
                </div>
                <div className="lab-cards">
                  {week.sessions.map((session, i) => {
                    const result = proposal(session);
                    return (
                      <article
                        className="lab-box"
                        key={session.slot.id}
                        data-active={selected === i}
                        aria-label={sampleDays[i]}
                      >
                        <div className="lab-row">
                          <h2>{sampleDays[i]}</h2>
                          <strong>{result.target}</strong>
                        </div>
                        <div className="lab-fields">
                          <label>
                            Dauer
                            <select
                              value={session.slot.minutes}
                              onChange={(e) =>
                                update(i, { minutes: +e.target.value })
                              }
                            >
                              {[
                                30, 40, 44, 45, 50, 60, 70, 74, 75, 80, 90, 105,
                                120,
                              ].map((v) => (
                                <option key={v} value={v}>
                                  {v} min
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <FocusPicker
                          value={session.slot.focuses}
                          change={(focuses) => update(i, { focuses })}
                        />
                        <details>
                          <summary>
                            Meterziel{" "}
                            {session.slot.goalMeters ? "· manuell" : "anpassen"}
                          </summary>
                          <label>
                            Manuelles Ziel (m)
                            <input
                              type="number"
                              min={1}
                              max={100000}
                              placeholder="Automatisch"
                              value={session.slot.goalMeters ?? ""}
                              onChange={(e) => {
                                const n = +e.target.value;
                                update(i, {
                                  goalMeters:
                                    n > 0 && n <= 100000 && Number.isInteger(n)
                                      ? n
                                      : undefined,
                                });
                              }}
                            />
                          </label>
                        </details>
                        {session.shift && (
                          <p className="lab-note">
                            BZ {session.shift.zone}{" "}
                            {session.shift.receive ? "von" : "auf"}{" "}
                            {
                              sampleDays[
                                week.sessions.findIndex(
                                  (other) =>
                                    other.slot.date === session.shift?.other,
                                )
                              ]
                            }{" "}
                            verschoben
                          </p>
                        )}
                        {result.rows.map((row) => (
                          <div className="lab-set" key={row.title}>
                            <b>{row.title}</b>
                            <span>{row.volume}</span>
                            <p>{row.detail}</p>
                          </div>
                        ))}
                        {result.notes.map((n) => (
                          <p className="lab-note" key={n}>
                            {n}
                          </p>
                        ))}
                        <div className="lab-foot">
                          <p>{result.balance}</p>
                          <button
                            className="lab-action"
                            onClick={() => {
                              setSelected(i);
                              const node =
                                document.getElementById("calculation");
                              node?.focus({ preventScroll: true });
                              node?.scrollIntoView();
                            }}
                          >
                            Rechenweg <ArrowDown size={15} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <section className="lab-trace" id="calculation" tabIndex={-1}>
                  <div className="lab-row">
                    <h2>Rechenweg · {sampleDays[selected]}</h2>
                    <select
                      aria-label="Einheit für Rechenweg"
                      value={selected}
                      onChange={(e) => setSelected(+e.target.value)}
                    >
                      {sampleDays.map((day, i) => (
                        <option value={i} key={day}>
                          {day}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Trace phase={phase} rec={rec} reference={reference} />
                  <button
                    className="lab-action"
                    onClick={() => {
                      setTab(1);
                      window.scrollTo(0, 0);
                    }}
                  >
                    Alle Regeln und Tabellen →
                  </button>
                </section>
              </>
            )}
          </>
        )}
        <footer>
          Beispieldaten · Änderungen gelten nur auf dieser Seite. Bestehende
          Trainingspläne bleiben unverändert.
        </footer>
      </main>
    </div>
  );
}
