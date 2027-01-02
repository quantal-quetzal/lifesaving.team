import { focusLabels } from "../catalog";
import type { ReactNode } from "react";
import { activation, sa, sprintProfiles, speedTargets } from "../load/profiles";
import {
  zones,
  rules,
  sessionShare,
  combinations,
  pauses,
  saSets,
  sprintAddition,
  support,
} from "../load/rules";
import { type Reference, targetSteps, meters } from "../load/model";
import { type Recommendation } from "../load/week";
import {
  type Attempt,
  seriesAdvice,
  describeSet,
  range,
  proposal,
} from "../load/series";
import {
  patterns,
  roles,
  pct,
  num,
  zoneNames,
  stages,
  type Phase,
  phases,
} from "./display";

type Row = { on?: boolean; cells: ReactNode[] };
function Table({ heads, rows }: { heads: string[]; rows: Row[] }) {
  return (
    <div className="lab-scroll">
      <table>
        <thead>
          <tr>
            {heads.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ on, cells }, i) => (
            <tr key={i} data-on={on}>
              {cells.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Points({ phase }: { phase: Phase }) {
  const { volumes, segment, fraction, start, end } = phase.volumeSteps;
  return (
    <>
      <Table
        heads={["Position", "Gesamtumfang"]}
        rows={volumes.map((v, i) => ({
          on: i === segment || i === segment + 1,
          cells: [["Start", "⅓", "⅔", "Ende"][i], v + " %"],
        }))}
      />
      <p>
        100 % entsprechen einer regulären Einheit gleicher Dauer inklusive Ein-
        und Ausschwimmen, Technik und Hauptserien.
      </p>
      <p>
        Im markierten Drittel sind {pct(fraction)} erreicht. Umfang = {start} %
        + {num(fraction)} × ({end} % − {start} %) ={" "}
        <b>{pct(phase.value.volume)}</b>.
      </p>
      <Table
        heads={["Position", "Phasenwert", "Strecke (m)", "BZ", "Zonenpaar"]}
        rows={phase.points.map((p) => ({
          on: p === phase.a || p === phase.b,
          cells: [
            pct(p[0]),
            p[1] + " %",
            range(p[2]),
            range(p[3]),
            p[4]?.join(" + ") ?? "–",
          ],
        }))}
      />
      <p>
        Die markierten Punkte begrenzen den Rechenabschnitt. Die nähere Position
        ({pct(phase.nearest[0])}) liefert die Zonen. Bei Gleichstand zählt die
        frühere. Etappenvorgaben haben Vorrang.
      </p>
    </>
  );
}
function Steps({ phase }: { phase: Phase }) {
  const p = phase.value;
  const steps =
    p.trainingStage && p.distanceProfile === "SPRINT"
      ? sprintProfiles[p.trainingStage][p.type]?.steps
      : undefined;
  if (!steps)
    return (
      <p>
        Für diese Kombination gilt das Phasenprofil ohne weitere Etappenstufe.
      </p>
    );
  return (
    <Table
      heads={["Ab Position", "Charakter", "BZ", "Strecke", "Vorgabe"]}
      rows={steps.map((s, i) => ({
        on:
          s.from <= phase.position &&
          (steps[i + 1]?.from ?? 2) > phase.position,
        cells: [
          pct(s.from),
          patterns[s.pattern],
          s.sprint
            ? "8"
            : s.parameters?.zone
              ? range(s.parameters.zone)
              : "Phase",
          s.sprint
            ? meters(s.sprint.fast)
            : s.parameters?.distance
              ? range(s.parameters.distance) + " m"
              : "Phase",
          s.cap
            ? "max. " + meters(s.cap)
            : s.sprint
              ? s.sprint.reps + " Sprints"
              : s.parameters?.share
                ? pct(s.parameters.share) + " HS"
                : "Phase",
        ],
      }))}
    />
  );
}
function ZoneTable({ rec }: { rec: Recommendation }) {
  const stage = rec.params.trainingStage ?? "GLT";
  const used = seriesAdvice(rec).sets.map((s) => s.zone);
  return (
    <Table
      heads={[
        "BZ",
        "Ziel",
        "Teilstrecke",
        "Obergrenze",
        "Pauserichtwerte nach Strecke",
      ]}
      rows={zoneNames.slice(1).map((name, i) => {
        const z = i + 1;
        const frame = zones[stage][z];
        return {
          on: used.includes(z),
          cells: [
            z,
            name,
            frame ? range(frame.distance) + " m" : "–",
            frame?.cap ? meters(frame.cap) : "–",
            frame
              ? pauses[z]
                  .filter(([d]) => d <= frame.distance[1])
                  .filter(
                    (_, j, list) =>
                      !list[j + 1] || list[j + 1][0] > frame.distance[0],
                  )
                  .map(
                    ([d, r]) =>
                      (d > frame.distance[0] ? "ab " + meters(d) + " " : "") +
                      (r[1] ? range(r) + " s" : "ohne Pause"),
                  )
                  .join(" · ") || "Wettkampfspezifisch"
              : "–",
          ],
        };
      })}
    />
  );
}
function Choices({ attempt, budget }: { attempt: Attempt; budget: number }) {
  return (
    <div className="lab-attempt">
      <b>
        {attempt.roles.length} HS ·{" "}
        {attempt.sets
          ? "gewählt"
          : attempt.reserved !== undefined
            ? "Mindestumfang zu groß"
            : "Keine passende Kombination"}
      </b>
      {attempt.specs.map((s, i) => {
        const set = attempt.sets?.[i],
          list = attempt.options[i],
          goal = budget * attempt.weights[i];
        return (
          <div key={i} className="lab-choice">
            <p>
              <b>
                {roles[attempt.roles[i]]} · BZ {s.zone}
              </b>{" "}
              · {pct(attempt.weights[i])} von {meters(budget)} = {meters(goal)}
            </p>
            <p>
              {s.label} · {range(s.distance)} m{" "}
              {" · höchstens " + meters(attempt.limits[i])}
              {s.sprint && " · bis zu " + s.sprint.reps + " Wiederholungen"}
            </p>
            {set && (
              <p>
                <b>{describeSet(set)}</b> = {meters(set.total!)}
                {set.sprint && <> · davon {meters(set.fastMeters!)} schnell</>}
              </p>
            )}
            {!list.length ? (
              <p>
                Keine Variante erfüllt die Strecken-, Wiederholungs- und
                Metergrenzen.
              </p>
            ) : (
              <details>
                <summary>
                  {list.length} mögliche Varianten in Auswahlreihenfolge
                </summary>
                <Table
                  heads={["Serie", "Meter", "Differenz zum Teilziel"]}
                  rows={list.map((v) => ({
                    on: set === v,
                    cells: [
                      describeSet(v),
                      meters(v.total!),
                      meters(v.total! - goal),
                    ],
                  }))}
                />
              </details>
            )}
          </div>
        );
      })}
      {attempt.reserved !== undefined && (
        <p>
          Mindestens {meters(attempt.reserved)} für diese Kombination. Der
          Schwerpunkt wird zuerst gewählt. Für jede weitere Serie bleiben
          mindestens die Meter ihrer kleinsten Variante verfügbar.
        </p>
      )}
    </div>
  );
}
export function Trace({
  phase,
  rec,
  reference,
}: {
  phase: Phase;
  rec: Recommendation;
  reference?: Reference;
}) {
  const p = rec.params,
    v = phase.value;
  const { a, b, t } = phase;
  const calc = targetSteps(
    reference,
    rec.slot.minutes,
    p.volume,
    rec.slot.poolMeters,
  );
  const attempts: Attempt[] = [];
  const { sets } = seriesAdvice(rec, attempts);
  const rows = proposal(rec);
  const budget = (rec.meters ?? 0) * p.share;
  const decisions: Record<string, string> = {
    transition: "Übergangsphase ohne feste Hauptserie.",
    race: "Wettkampfschutz ersetzt den intensiven Reiz durch lockere Technik.",
    activation:
      "Sprintaktivierung mit höchstens " +
      activation.maxReps +
      " Wiederholungen.",
    profile: "Der Schwerpunkt folgt dem Phasenprofil.",
  };
  return (
    <div className="lab-flow">
      <details open>
        <summary>Phase und Position · {pct(phase.position)}</summary>
        <p>
          {p.trainingStage} · {phases[p.type]} · Woche {p.index + 1} von{" "}
          {p.count}.{" "}
          {p.count === 1
            ? "Bei einer Woche gilt die feste Position der Phase."
            : p.index +
              " ÷ " +
              (p.count - 1) +
              " = " +
              pct(phase.position) +
              " des Zyklus."}
        </p>
        <Points phase={phase} />
        <p>
          Die Anzeige ist gerundet. Die Rechnung verwendet die genauen Werte.
        </p>
        <p>
          HS · Anteil zwischen den beiden Punkten = ({pct(phase.position)} −{" "}
          {pct(a[0])}) ÷ ({pct(b[0])} − {pct(a[0])}) = <b>{pct(t)}</b>.
        </p>
        <p>
          HS-Anteil der Kurve = {a[1]} % + {num(t)} × ({b[1]} % − {a[1]} %) ={" "}
          {pct((a[1] + t * (b[1] - a[1])) / 100)}. Nach Etappenvorgaben gelten{" "}
          <b>{pct(v.share)}</b>.
        </p>
        <Steps phase={phase} />
      </details>
      <details open>
        <summary>Termin · {rec.label}</summary>
        {!!rec.slot.focuses?.length && (
          <p>
            Gewählt · {rec.slot.focuses.map((k) => focusLabels[k]).join(" · ")}.
            Maßgeblich bleiben Phase, Etappe, Wettkampfschutz und verfügbare
            Meter.
          </p>
        )}
        <p>
          {decisions[rec.decision]}{" "}
          {!rec.allowExtras && "Wettkampfwoche mit höchstens einer Hauptserie."}
        </p>
        <p>
          {patterns[p.pattern]} · Schwerpunkt BZ {p.zone[1]} ·{" "}
          {range(p.distance)} m · {pct(p.share)} für Hauptserien.
        </p>
        {p.pattern === "pyramidal" && (
          <p>
            Bei mehreren Serien gilt das Zonenpaar {p.pyramid.join(" + ")}. Für
            BZ 5 müssen Etappe und Teilziel ab{" "}
            {meters(rules.minimumZoneFiveMeters)} passen, sonst gilt BZ 4. Die
            Planwoche kann die zweite Serie durch BZ 7 oder 8 ersetzen. Passende
            Schwerpunkte können diese Ergänzung innerhalb der Woche verschieben.
          </p>
        )}
      </details>
      <details open>
        <summary>Meterziel · {rows.target}</summary>
        {calc && reference ? (
          <p>
            {meters(reference.distanceMeters)} ÷ {reference.durationMinutes} min
            × {rec.slot.minutes} min × {pct(p.volume)} = {meters(calc.raw)}.
            Gerundet auf {meters(calc.step)} ergibt das{" "}
            <b>{meters(calc.rounded)}</b>.
          </p>
        ) : (
          <p>Ohne gültige Referenz entfällt die Hochrechnung.</p>
        )}
        {rec.slot.goalMeters !== undefined && (
          <p>
            Deine manuelle Vorgabe von {meters(rec.slot.goalMeters)} hat
            Vorrang.
          </p>
        )}
        {rec.decision === "profile" && (
          <p>
            Bis {rules.shareBaseMinutes} min gelten {pct(v.share)} +{" "}
            {num(rules.shareIncrease * 100)} Prozentpunkte ={" "}
            {pct(sessionShare(v.share, rules.shareBaseMinutes))}.
            {rec.slot.minutes > rules.shareBaseMinutes && (
              <>
                {" "}
                Für den Rest gilt {pct(rules.extraShare)}. Gewichtet nach Dauer
                ergibt das ({rules.shareBaseMinutes} ×{" "}
                {pct(sessionShare(v.share, rules.shareBaseMinutes))} +{" "}
                {rec.slot.minutes - rules.shareBaseMinutes} ×{" "}
                {pct(rules.extraShare)}) ÷ {rec.slot.minutes} = {pct(p.share)}.
              </>
            )}
          </p>
        )}
        {rec.shift && (
          <p>
            BZ {rec.shift.zone}{" "}
            {rec.shift.receive ? "übernommen vom" : "verschoben auf den"}{" "}
            {rec.shift.other}. Die schnellen Meter der Woche bleiben gleich.
          </p>
        )}
        {rec.meters !== undefined && (
          <p>
            Budget = {meters(rec.meters)} × {pct(p.share)} ={" "}
            <b>{meters(budget)}</b>.
          </p>
        )}
      </details>
      <details open>
        <summary>Serienauswahl · {sets.length} HS</summary>
        {!!attempts.length && (
          <p>
            {rec.slot.minutes} min erlauben bis zu{" "}
            {rules.minutes.filter((m) => rec.slot.minutes >= m).length} HS.{" "}
            {patterns[p.pattern]} bietet {combinations[p.pattern].length}{" "}
            Rollen. Die App versucht zuerst die größte zulässige Kombination.
          </p>
        )}
        {attempts.map((a) => (
          <Choices key={a.roles.length} attempt={a} budget={budget} />
        ))}
        {rows.notes.map((n) => (
          <p key={n}>{n}</p>
        ))}
        {rows.balance && (
          <p>
            <b>{rows.balance}</b>. Sprints stehen in der Ausgabe zuerst. Lockere
            Der lockere Bahnrest zählt zum Umfang.
          </p>
        )}
      </details>
      <details>
        <summary>Strecken und Pausen · {p.trainingStage}</summary>
        <ZoneTable rec={rec} />
      </details>
    </div>
  );
}

export function Rulebook({
  phase,
  rec,
}: {
  phase: Phase;
  rec: Recommendation;
}) {
  const p = phase.value;
  const targets = speedTargets[p.trainingStage ?? "GLT"];
  const chosen = rec.allowExtras
    ? sprintAddition(rec.params, rec.slot.minutes, rec.slot.poolMeters ?? 25)
        ?.speed
    : undefined;
  return (
    <div className="lab-book">
      <h2>Vom Zyklus zur Hauptserie</h2>
      <p>
        Die Tabellen folgen deiner Auswahl oben. Die Markierungen zeigen die
        verwendeten Kurvenpunkte, die aktuelle Stufe und die Zonen der gewählten
        Einheit ({rec.slot.minutes} min).
      </p>
      <section>
        <h3>1 · Wochenposition und Belastung</h3>
        <Points phase={phase} />
        <p>
          Die Anzeige ist gerundet. Die Rechnung verwendet die genauen Werte.
        </p>
        <p>
          Position = (Woche − 1) ÷ (Wochenzahl − 1). Eine einzelne Woche liegt
          bei 50 %, im WZ bei 100 %, im ÜZ bei 0 %. Zwischen den Punkten werden
          Umfang, Anteil und Streckengrenzen linear berechnet.
        </p>
        <Steps phase={phase} />
        <p>
          Für den Termin gilt die letzte erreichte Stufe. Die Prozentwerte
          steuern die Meter der Einheit und das gemeinsame Budget aller
          Hauptserien.
        </p>
      </section>
      <section>
        <h3>2 · Termin und Wettkampf</h3>
        <p>
          Zum Phasenwert kommen {num(rules.shareIncrease * 100)} Prozentpunkte.
          Für den Umfang über {rules.shareBaseMinutes} Minuten sind{" "}
          {pct(rules.extraShare)} eingeplant. ÜZ, Wettkampfschutz und
          Aktivierung bleiben ausgenommen.
        </p>
        <p>
          Im pyramidalen Sprintprofil kann S oder SA eine passende Ergänzung aus
          einer Einheit mit drei Serien in eine mit zwei Serien holen. Beide
          Meterziele und die schnellen Meter bleiben erhalten. Termine mit
          Plantext und Wettkampfwochen sind geschützt. Ohne passende Kombination
          bleibt die Verteilung bestehen.
        </p>
        <p>
          Jede Wassereinheit wird unabhängig geplant. Manuelle Meter gehen vor.
          Sonst gilt Referenzstrecke × Dauer ÷ Referenzdauer × Umfangsfaktor,
          gerundet auf 50 m bei 25- und 50-m-Bahnen.
        </p>
        <p>
          Im ÜZ entfallen feste Serien. Der Wettkampfschutz kann eine lockere
          Serie in BZ 1 mit {pct(support.share)} Anteil vorgeben. In
          Wettkampfwochen entfällt jede Zusatzserie. BZ 6 und 7 werden durch
          lockere Arbeit ersetzt. Bei weniger als {activation.daysBefore} Tagen
          bis zum Wettkampf oder danach gilt das auch für BZ 4, 5 und 8. Sonst
          bleiben bis zu {activation.maxReps} Aktivierungssprints.
        </p>
      </section>
      <section>
        <h3>3 · Rollen und Aufteilung</h3>
        <Table
          heads={["Charakter", "Rollen in der Berechnung"]}
          rows={Object.entries(combinations).map(([pattern, list]) => ({
            on: pattern === p.pattern,
            cells: [
              patterns[pattern as keyof typeof patterns],
              list.map((r) => roles[r]).join(" + "),
            ],
          }))}
        />
        <Table
          heads={["Ab Minuten", "Maximal", "Aufteilung"]}
          rows={rules.minutes.map((n, i) => ({
            on:
              rec.slot.minutes >= n &&
              rec.slot.minutes < (rules.minutes[i + 1] ?? Infinity),
            cells: [n, i + 1 + " HS", rules.weights[i].map(pct).join(" / ")],
          }))}
        />
        <p>
          Ausdauer bevorzugt längere, Kraftausdauer kürzere Teilstrecken in BZ
          2–4 bei höchstens {pct(rules.focusTolerance)} Abweichung vom Teilziel.
          Zusammen entfällt die Längenpräferenz. Widerstand und Übung bestimmt
          die Trainerin.
        </p>
        <p>
          Das Phasenpaar gilt als Ausgangspunkt. Ab zwei Serien ist zum Ende
          eines mehrwöchigen EZ und in GZ-Woche {rules.speedWeek} vor der
          Entlastung ein Sprint vorgesehen. BZ 5 braucht mindestens{" "}
          {meters(rules.minimumZoneFiveMeters)} Teilziel. Kurze Sprints umfassen
          bis zu {rules.speed.reps} × {meters(rules.speed.fast)}, im GLT-EZ bis
          zu 8 × 10 m.
        </p>
        <h3>Schnelligkeit im GZ · {stages[p.trainingStage ?? "GLT"]}</h3>
        <p>
          In GZ-Woche {rules.speedWeek} gelten die folgenden Ziele. S verlängert
          kurze Ergänzungen im GZ vor der letzten Woche ab ABT auf{" "}
          {meters(rules.focusedSprintMeters)}. Ein passender Schwerpunkt kann
          eine vorhandene Ergänzung verschieben. Für BZ 7 oder 8 an zweiter
          Stelle sind 30 % vorgesehen. Meter über der Serienobergrenze gehen an
          die lockere dritte Serie oder bei zwei Serien an die erste.
        </p>
        <Table
          heads={["Ab Minuten", "Ziel"]}
          rows={targets.map((t) => ({
            on: t === chosen,
            cells: [t.from, t.reps + " × " + meters(t.fast)],
          }))}
        />
        <p>
          Eine Wiederholung zählt als ganze Bahn. Bei zu wenig Metern sinkt die
          Wiederholungszahl. Startart und Aufteilung legt das Trainerteam fest.
        </p>
      </section>
      <section>
        <h3>4 · Übungsrahmen für {stages[p.trainingStage!]}</h3>
        <ZoneTable rec={rec} />
        <p>
          Es gilt die erreichte Pausenstufe je Arbeitsstrecke. Die Serie muss
          auf ganze Bahnen passen. Bei Sprints wird der Rest jeder Bahn locker
          geschwommen. Die Schnittmenge aus Phasen- und Etappenstrecken geht
          vor. Ist sie leer, gilt der Rahmen der BZ.
        </p>
        <p>
          Streckenliste in Metern · {rules.distances.join(", ")}. Bevorzugt 4,
          5, 6, 8, 10, 12 und weitere gerade Wiederholungen bis{" "}
          {rules.maximumReps}. Ab {meters(rules.longRepeat)} sind auch zwei oder
          drei regulär möglich, darunter als Reserve. Toleranz ±
          {pct(rules.tolerance)} um das Teilziel. In BZ 1 und 2 ist ersatzweise
          eine durchgehende Strecke möglich. In BZ 5 haben{" "}
          {meters(rules.zoneFivePreference.length)} innerhalb von{" "}
          {pct(rules.zoneFivePreference.tolerance)} Vorrang, falls zulässig.
        </p>
      </section>
      <section>
        <h3>5 · Schnelligkeitsausdauer im Sprintprofil</h3>
        <Table
          heads={["Etappe", "Schnelle Meter", "WZ maximal", "Strecke"]}
          rows={Object.entries(sa).map(([key, v]) => ({
            on: key === p.trainingStage,
            cells: [
              key,
              v.min + "–" + v.max,
              v.competition || "–",
              range(v.distance) + " m",
            ],
          }))}
        />
        <Table
          heads={["Strecke", "Mögliche Wiederholungen vor Etappenfilter"]}
          rows={saSets.map((v) => ({
            cells: [meters(v.length), v.reps.join(", ")],
          }))}
        />
        <p>
          Im GZ ab {rules.saMinimumWeeks} Wochen ist in der vorletzten Woche ab{" "}
          {rules.minutes[2]} Minuten BZ 7 als zweite Serie vorgesehen. Dafür
          müssen drei Serien auf der gewählten Bahn ins Meterziel passen. Im GLT
          geht das nur auf der 25-m-Bahn. SA bevorzugt bei gleichem Umfang{" "}
          {meters(rules.saPreferredLength)} als Teilstrecke. Die dritte Serie
          bleibt locker. Wettkampfwochen haben Vorrang.
        </p>
      </section>
      <section>
        <h3>6 · Auswahl und Rückfall</h3>
        <p>
          Die App sucht zuerst die passendste Wiederholungszahl je Strecke und
          prüft dann kleinere Varianten. Meist entscheidet der Abstand zum
          Teilziel, danach die geringere Wiederholungszahl. BZ 6 hat eine feste
          Meterobergrenze, BZ 7 eigene Serienformen. Bei Sprints zählen
          möglichst viele passende Wiederholungen.
        </p>
        <p>
          Reicht der Platz für einen vorgegebenen Sprintblock nur allein,
          entfällt die Ergänzung zuerst. Passt eine Kombination nicht, versucht
          die App eine Serie weniger. Das Einheitsziel ist verbindlich, der
          HS-Anteil ein Richtwert. Die Trainerin beurteilt Erholung, Technik und
          verfügbare Zeit.
        </p>
      </section>
    </div>
  );
}
export function Sources() {
  return (
    <div className="lab-book">
      <h2>Was steckt hinter den Vorschlägen?</h2>
      <p>
        Das Modell ist eine Planungshilfe für den Rettungssprint. Es berechnet
        keine individuellen Schwellen. Die tatsächliche Belastung hängt unter
        anderem von Tempo, Disziplin, Technik und Erholung ab.
      </p>
      <section>
        <h3>Saison und Zyklen</h3>
        <p>
          Wilke und Madsen,{" "}
          <i>Wege zum Topschwimmer, Band 2 · Aufbau- und Anschlusstraining</i>,
          ist die Hauptquelle des Projekts für die Zyklusplanung.
          Wochenverteilung und Interpolation sind Entscheidungen des Projekts.
        </p>
      </section>
      <section>
        <h3>Belastungszonen und Pausen</h3>
        <p>
          Die{" "}
          <a href="https://rtk.schwimmen.sport-iat.de/fileadmin/user_upload/DSV-Schwimmen/Bilddokumente/Belastungszonen_im_Schwimmsport.pdf">
            DSV-Zonensystematik nach Rudolph
          </a>{" "}
          gibt die Trainingsziele vor. Die Strecken und Pausen im Simulator sind
          eigens gewählte Richtwerte. Besonders in BZ 4 und 5 weichen sie von
          der Tabelle ab.
        </p>
      </section>
      <section>
        <h3>Intensität und Seriengestaltung</h3>
        <p>
          Die{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/33952709/">
            Übersicht zur Intensitätsverteilung
          </a>{" "}
          betrachtet längere Zeiträume. Die Charakteristik einer Einheit
          beschreibt nur die Rollen der Hauptserien. Die tatsächliche
          Wochenverteilung lässt sich daraus nicht ablesen.
        </p>
        <p>
          Die{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/16293903/">
            Studie zu 50- und 100-m-Intervallen
          </a>{" "}
          dient zur Einordnung der Sauerstoffaufnahme. Die 200-m-Grenze und die
          Präferenz für 100er in BZ 5 sind Trainerentscheidungen.
        </p>
      </section>
      <section>
        <h3>Kraftausdauer</h3>
        <p>
          Die{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/35099631/">
            Übersicht zum Krafttraining im Schwimmen
          </a>{" "}
          untersucht verschiedene Trainingsmethoden. Die kürzeren Teilstrecken
          und das Toleranzfenster von {pct(rules.focusTolerance)} sind
          Modellannahmen. Erst die konkrete Aufgabe, der Widerstand und die
          Ausführung bestimmen den Kraftreiz.
        </p>
      </section>
      <section>
        <h3>Sprintstart</h3>
        <p>
          Eine{" "}
          <a href="https://pubmed.ncbi.nlm.nih.gov/33666145/">
            Studie zum Blockstart
          </a>{" "}
          misst die Startleistung bis 15 m. Die Wiederholungen und Zeitstufen im
          Simulator sind Modellannahmen.
        </p>
      </section>
      <section>
        <h3>Grenzen des Modells</h3>
        <p>
          Die drei Wassertage sind Beispiele. Umfang, Kombinationen und Pausen
          beruhen auch auf Vereinspraxis. Die App prüft keine individuelle
          Trainingsverträglichkeit. Aktive Pausen und die Gestaltung der freien
          Meter bleiben bei der Trainerin.
        </p>
      </section>
    </div>
  );
}
