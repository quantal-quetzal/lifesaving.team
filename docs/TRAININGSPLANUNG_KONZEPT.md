# Spezifikation – Automatische Saisonperiodisierung

[Zielbild und Planungsstände](TRAININGSPLANUNG_VISION.md)

## 1. Zielsetzung

Implementierung eines deterministischen Algorithmus zur automatischen zeitlichen Strukturierung einer Trainingssaison im Schwimm- und Rettungssport.

Der Anwender soll mit möglichst wenigen Eingaben eine vollständige Saisonplanung erhalten. Der Algorithmus orientiert sich an den trainingswissenschaftlichen Prinzipien aus _Langfristige Ausbildung von Leistungsschwimmern_, Kapitel F3, Seiten 253–269.

Die konkreten Entscheidungsregeln, Grenzwerte und Prioritäten sind teilweise daraus abgeleitete Implementierungsentscheidungen.

Die erste Ausbaustufe umfasst ausschließlich die zeitliche Periodisierung. Trainingsinhalte, Trainingsumfang, Intensitäten und Belastungsrhythmisierung werden später ergänzt.

## 2. Planungshierarchie

```text
Season
└── Macrocycle[]
    └── Mesocycle[]
        └── Microcycle[]
```

| Ebene      | Bedeutung                                           |
| ---------- | --------------------------------------------------- |
| Season     | Gesamte Trainingssaison                             |
| Macrocycle | Trainingsabschnitt mit einem Saisonhighlight        |
| Mesocycle  | Trainingsphase mit einer übergeordneten Zielsetzung |
| Microcycle | Trainingswoche von Montag bis Sonntag               |

Alle Ebenen bilden eine lückenlose, überschneidungsfreie zeitliche Hierarchie.

## 3. Eingabeparameter

```typescript
type SeasonConfig = {
  start: LocalDate;
  highlights: LocalDate[];
  trainingStage?: TrainingStage;
  distanceProfile?: DistanceProfile;
};
```

### 3.1 Pflichtparameter

| Parameter    | Beschreibung                |
| ------------ | --------------------------- |
| `start`      | Beginn der Saison           |
| `highlights` | Termine der Hauptwettkämpfe |

Das Saisonende wird automatisch berechnet.

Ein Highlight repräsentiert einen Hauptwettkampf, auf den die sportliche Form ausgerichtet werden soll. Andere Wettkämpfe innerhalb der Saison bleiben zunächst unberücksichtigt.

### 3.2 Optionale Parameter

Die folgenden Parameter gelten für die gesamte Saison. Sie werden für spätere Erweiterungen der Belastungssteuerung vorgesehen und beeinflussen die zeitliche Planung in der ersten Ausbaustufe noch nicht.

#### Trainingsetappe

```typescript
type TrainingStage = "GLT" | "ABT" | "AST" | "HLT";
```

Orientierungswerte für den Rettungssport:

| Wert | Bezeichnung           | Alter ca. | Schwerpunkt                           |
| ---- | --------------------- | --------: | ------------------------------------- |
| GLT  | Grundlagentraining    |      8–12 | Vielseitigkeit, Technik, Koordination |
| ABT  | Aufbautraining        |     13–16 | Grundlagen, Technik, Belastbarkeit    |
| AST  | Anschlusstraining     |     17–20 | Spezialisierung, Intensivierung       |
| HLT  | Hochleistungstraining |     ab 21 | Individuelle Leistungsoptimierung     |

Die Altersangaben sind an den Rettungssport angepasste Orientierungswerte. Die Trainingsetappe wird vom Anwender frei gewählt.

#### Distanzprofil

```typescript
type DistanceProfile = "SPRINT" | "MIDDLE" | "LONG" | "ALLROUND";
```

| Wert     | Hauptstrecken   | Schwerpunkt                                       |
| -------- | --------------- | ------------------------------------------------- |
| SPRINT   | 50–100 m        | Schnelligkeit, Kraft, anaerobe Leistungsfähigkeit |
| MIDDLE   | 200–400 m       | Aerob-anaerobe Leistungsfähigkeit                 |
| LONG     | ab 800 m        | Aerobe Leistungsfähigkeit                         |
| ALLROUND | Unterschiedlich | Vielseitige Entwicklung                           |

## 4. Datenmodell

Die folgenden TypeScript-Definitionen dienen als Referenz. Bestehende Datenmodelle und Konventionen der Anwendung sind zu berücksichtigen.

```typescript
type LocalDate = string; // ISO 8601: YYYY-MM-DD

type DateRange = {
  start: LocalDate;
  end: LocalDate;
};

type Season = DateRange & {
  config: SeasonConfig;
  macrocycles: Macrocycle[];
};

type Macrocycle = DateRange & {
  highlight: LocalDate;
  transitionWeeks: number;
  mesocycles: Mesocycle[];
};

type Mesocycle = DateRange & {
  type: MesocycleType;
  occurrence: number;
  microcycles: Microcycle[];
};

type Microcycle = DateRange;

type MesocycleType =
  | "INTRODUCTION"
  | "BASE"
  | "PREPARATION"
  | "COMPETITION"
  | "TRANSITION";
```

`occurrence` bezeichnet das Auftreten eines bestimmten Mesozyklustyps innerhalb eines Makrozyklus. Die Zählung beginnt bei 1.

Dadurch lassen sich beispielsweise GZ1, GZ2 und GZ3 ohne zusätzliche Typen abbilden.

Die Dauer eines Zyklus wird aus seinem Datumsbereich berechnet.

## 5. Öffentliche Schnittstellen

```typescript
function generateSeason(config: SeasonConfig): PlanningResult<Season>;

function getMacrocycles(
  start: LocalDate,
  highlights: LocalDate[],
): PlanningResult<Macrocycle[]>;

function getMesocycles(macrocycle: Macrocycle): PlanningResult<Mesocycle[]>;

function getMicrocycles(mesocycle: Mesocycle): Microcycle[];
```

`generateSeason` orchestriert die Berechnung aller untergeordneten Ebenen und aggregiert deren Feedback.

Die einzelnen Funktionen sollen unabhängig testbar und möglichst frei von Seiteneffekten sein.

## 6. Allgemeine Datumsregeln

- Eine Trainingswoche beginnt montags und endet sonntags.
- Alle Datumsbereiche verstehen sich einschließlich Start- und Enddatum.
- Der Saisonstart wird auf den Montag der betreffenden Kalenderwoche normalisiert.
- Highlights behalten ihr tatsächliches Datum.
- Ein Highlight liegt immer in der letzten Woche des Wettkampfzyklus.
- Sämtliche Zyklen bestehen aus vollständigen Trainingswochen.
- Datumsberechnungen erfolgen kalenderbasiert und unabhängig von Zeitzonen und Sommerzeit.
- Die Reihenfolge der eingegebenen Highlights ist unerheblich.

## 7. Berechnung der Makrozyklen

### 7.1 Grundprinzip

Jedes Highlight erzeugt genau einen Makrozyklus.

Ein Makrozyklus umfasst den Trainingszeitraum bis zum Highlight sowie den nachfolgenden Übergangszyklus.

Der Übergangszyklus gehört zum abgeschlossenen Makrozyklus.

### 7.2 Standardwerte

```typescript
const DEFAULT_TRANSITION_WEEKS = {
  regular: 1,
  seasonEnd: 2,
};
```

| Situation                  | Übergangszyklus |
| -------------------------- | --------------: |
| Zwischen zwei Makrozyklen  |         1 Woche |
| Nach dem letzten Highlight |        2 Wochen |
| Sehr kurze Makrozyklen     |   ggf. 0 Wochen |

### 7.3 Algorithmus

1. Eingabedaten validieren.
2. Highlights chronologisch sortieren.
3. Saisonstart auf Montag normalisieren.
4. Für jedes Highlight den Sonntag seiner Kalenderwoche bestimmen.
5. Die vorgesehenen Übergangswochen anhängen.
6. Den darauffolgenden Montag als Beginn des nächsten Makrozyklus verwenden.
7. Das Ende des letzten Makrozyklus als Saisonende verwenden.

```typescript
macrocycle.start = previousMacrocycle
  ? addDays(previousMacrocycle.end, 1)
  : startOfWeek(seasonStart);

macrocycle.end = addWeeks(endOfWeek(highlight), transitionWeeks);
```

### 7.4 Kurze Abstände zwischen Highlights

Die Übergangsdauer muss vor der endgültigen Festlegung der Makrozyklusgrenzen geprüft werden.

Ein Übergangszyklus kann entfallen, wenn dadurch die Mindestdauer des nachfolgenden Makrozyklus erreicht wird.

Reihenfolge der Entscheidungen:

1. Reguläre Übergangsdauer verwenden.
2. Prüfen, ob dem folgenden Makrozyklus mindestens vier Wochen bis einschließlich Highlight zur Verfügung stehen.
3. Falls erforderlich, den vorherigen Übergangszyklus kürzen oder streichen.
4. Falls weiterhin weniger als vier Wochen verfügbar sind, einen Planungsfehler zurückgeben.

Bei einem Makrozyklus mit lediglich vier Wochen bis einschließlich Highlight entfällt auch dessen eigener Übergangszyklus.

Diese konkrete Grenzregel ist ein Implementierungsvorschlag für die bislang besprochenen Sonderfälle.

## 8. Berechnung der Mesozyklen

### 8.1 Mesozyklustypen

| Kürzel | Typ          | Regeldauer | Zielsetzung                                    |
| ------ | ------------ | ---------: | ---------------------------------------------- |
| EZ     | INTRODUCTION | 2–3 Wochen | Wiedereinstieg, allgemeine Belastbarkeit       |
| GZ     | BASE         | 6–8 Wochen | Aerobe Grundlagen, Technik, Belastungstoleranz |
| VZ     | PREPARATION  | 2–4 Wochen | Wettkampfspezifische Leistungsentwicklung      |
| WZ     | COMPETITION  | 2–3 Wochen | Formausprägung, Tapering, Hauptwettkampf       |
| ÜZ     | TRANSITION   | 1–2 Wochen | Physische und mentale Erholung                 |

Die Regeldauern sind Orientierungswerte. Bei kurzen Makrozyklen können einzelne Phasen verkürzt werden oder entfallen.

### 8.2 Reihenfolge

Die relative Reihenfolge ist unveränderlich.

```text
EZ → GZ1 → GZ2 → … → VZ → WZ → ÜZ
```

Ein Makrozyklus darf mehrere Grundlagenzyklen enthalten.

Alle anderen Mesozyklustypen dürfen höchstens einmal vorkommen.

### 8.3 Verfügbare Trainingswochen

Der Übergangszyklus wird bereits auf Makrozyklusebene festgelegt. Seine Dauer steht für die weitere Verteilung fest.

```typescript
const availableWeeks = durationInWeeks(macrocycle) - macrocycle.transitionWeeks;
```

Alternativ entspricht `availableWeeks` der Anzahl vollständiger Kalenderwochen vom Makrozyklusbeginn bis einschließlich der Highlightwoche.

Dadurch bleibt das Highlight unabhängig von der Übergangsdauer korrekt positioniert.

### 8.4 Reguläre Mindestbesetzung

```typescript
const minimumAllocation = {
  introduction: 2,
  base: 6,
  preparation: 2,
  competition: 2,
};
```

Eine reguläre vollständige Periodisierung benötigt damit zwölf Wochen zuzüglich des Übergangszyklus.

### 8.5 Kürzungsprioritäten

Bei unzureichender Dauer gelten folgende Prioritäten:

1. Zusätzliche Grundlagenzyklen entfallen.
2. Einleitungszyklus verkürzen und anschließend streichen.
3. Übergangszyklus bei Bedarf kürzen. Dies geschieht bereits auf Makrozyklusebene.
4. Vorbereitungszyklus verkürzen.
5. Grundlagenzyklus schrittweise auf mindestens zwei Wochen reduzieren.
6. Wettkampfzyklus auf mindestens eine Woche reduzieren.

Der Wettkampfzyklus darf niemals entfallen.

### 8.6 Konkrete Verteilung bei kurzen Makrozyklen

Für die eindeutige Implementierung wird folgende Verteilung als erster algorithmischer Vorschlag festgelegt.

Die Wochenangaben verstehen sich **ohne Übergangszyklus**.

| Verfügbare Wochen |  EZ |  GZ |  VZ |  WZ |
| ----------------: | --: | --: | --: | --: |
|               < 4 |   – |   – |   – |   – |
|                 4 |   0 |   2 |   1 |   1 |
|                 5 |   0 |   2 |   1 |   2 |
|                 6 |   0 |   3 |   1 |   2 |
|                 7 |   0 |   4 |   1 |   2 |
|                 8 |   0 |   5 |   1 |   2 |
|                 9 |   0 |   6 |   1 |   2 |
|                10 |   0 |   6 |   2 |   2 |
|                11 |   1 |   6 |   2 |   2 |
|                12 |   2 |   6 |   2 |   2 |

Die ausdrücklich vereinbarte minimale Struktur eines vierwöchigen Makrozyklus lautet:

```text
2 GZ + 1 VZ + 1 WZ
```

EZ und ÜZ entfallen.

Die Möglichkeit, den VZ vollständig in den GZ zu integrieren, bleibt für spätere Sonderfälle vorgesehen.

### 8.7 Verteilung zusätzlicher Wochen

Ab zwölf verfügbaren Trainingswochen wird von der regulären Mindestbesetzung ausgegangen.

Zusätzliche Wochen werden strikt nach folgender Priorität verteilt:

| Priorität | Mesozyklus |          Zielumfang |
| --------: | ---------- | ------------------: |
|         1 | GZ         |            8 Wochen |
|         2 | VZ         |            3 Wochen |
|         3 | WZ         |            3 Wochen |
|         4 | EZ         |            3 Wochen |
|         5 | VZ         |            4 Wochen |
|         6 | GZ         | Verbleibende Wochen |

Referenzimplementierung:

```typescript
type Allocation = {
  introduction: number;
  base: number;
  preparation: number;
  competition: number;
};

function allocateRegularWeeks(availableWeeks: number): Allocation {
  if (availableWeeks < 12) {
    throw new Error("Expected at least 12 weeks");
  }

  const allocation: Allocation = {
    introduction: 2,
    base: 6,
    preparation: 2,
    competition: 2,
  };

  let remaining = availableWeeks - 12;

  const priorities: [keyof Allocation, number][] = [
    ["base", 8],
    ["preparation", 3],
    ["competition", 3],
    ["introduction", 3],
    ["preparation", 4],
  ];

  for (const [phase, target] of priorities) {
    const additional = Math.min(remaining, target - allocation[phase]);

    allocation[phase] += additional;
    remaining -= additional;
  }

  allocation.base += remaining;

  return allocation;
}
```

## 9. Aufteilung der Grundlagenphase

### 9.1 Grundprinzip

Eine längere Grundlagenphase wird in mehrere aufeinanderfolgende Grundlagenzyklen unterteilt.

Die Abbildungen 241–243 der Buchvorlage zeigen unter anderem eine Aufteilung der Grundlagenphase in zweimal vier Wochen.

Daraus wird folgende flexible Regel abgeleitet:

| Gesamtdauer der Grundlagenphase | Anzahl Grundlagenzyklen |
| ------------------------------- | ----------------------: |
| 2–7 Wochen                      |                       1 |
| 8–12 Wochen                     |                       2 |
| 13–18 Wochen                    |                       3 |
| 19–24 Wochen                    |                       4 |
| 25–30 Wochen                    |                       5 |
| …                               |                       … |

### 9.2 Algorithmus

```typescript
function splitBasePhase(weeks: number): number[] {
  if (weeks < 8) {
    return [weeks];
  }

  const count = Math.ceil(weeks / 6);

  const duration = Math.floor(weeks / count);
  const remainder = weeks % count;

  return Array.from(
    { length: count },
    (_, index) => duration + (index < remainder ? 1 : 0),
  );
}
```

Die Dauer wird möglichst gleichmäßig verteilt. Zusätzliche Wochen werden den früheren Grundlagenzyklen zugeordnet.

Beispiele:

| Wochen | Aufteilung    |
| -----: | ------------- |
|      6 | 6             |
|      8 | 4 + 4         |
|      9 | 5 + 4         |
|     10 | 5 + 5         |
|     12 | 6 + 6         |
|     13 | 5 + 4 + 4     |
|     16 | 6 + 5 + 5     |
|     20 | 5 + 5 + 5 + 5 |

Die Anzahl der Grundlagenzyklen ist grundsätzlich unbegrenzt.

Eine außergewöhnlich lange Grundlagenphase soll entsprechendes Feedback erzeugen.

## 10. Erzeugung der Mesozyklen

Nach der Berechnung der Dauer werden die einzelnen Phasen in ihrer festgelegten Reihenfolge erzeugt.

```typescript
type PhaseAllocation = {
  type: MesocycleType;
  weeks: number;
};
```

```typescript
const phases: PhaseAllocation[] = [
  {
    type: "INTRODUCTION",
    weeks: allocation.introduction,
  },
  ...splitBasePhase(allocation.base).map((weeks) => ({
    type: "BASE" as const,
    weeks,
  })),
  {
    type: "PREPARATION",
    weeks: allocation.preparation,
  },
  {
    type: "COMPETITION",
    weeks: allocation.competition,
  },
  {
    type: "TRANSITION",
    weeks: macrocycle.transitionWeeks,
  },
];
```

Phasen mit einer Dauer von null Wochen werden entfernt.

Anschließend werden die Datumsbereiche fortlaufend berechnet.

```typescript
let cursor = macrocycle.start;

for (const phase of phases) {
  if (phase.weeks === 0) continue;

  const start = cursor;
  const end = addDays(addWeeks(start, phase.weeks), -1);

  // Create mesocycle

  cursor = addDays(end, 1);
}
```

Die Datumsbereiche dürfen sich weder überschneiden noch Lücken enthalten.

## 11. Berechnung der Mikrozyklen

Ein Mikrozyklus entspricht genau einer Kalenderwoche.

Für diese Berechnung sind keine zusätzlichen Parameter erforderlich.

```typescript
function getMicrocycles(mesocycle: Mesocycle): Microcycle[] {
  const result: Microcycle[] = [];

  let cursor = mesocycle.start;

  while (cursor <= mesocycle.end) {
    result.push({
      start: cursor,
      end: addDays(cursor, 6),
    });

    cursor = addWeeks(cursor, 1);
  }

  return result;
}
```

Die Mikrozyklen erhalten in einer späteren Ausbaustufe zusätzliche Informationen zur Belastungssteuerung.

## 12. Maschinenlesbares Planungsfeedback

### 12.1 Zielsetzung

Der Algorithmus soll auch bei ungewöhnlichen Rahmenbedingungen möglichst eine verwendbare Planung erzeugen.

Fachlich ungünstige Konstellationen werden durch strukturiertes Feedback kenntlich gemacht.

Die Darstellung und Übersetzung der Hinweise erfolgt durch die Benutzeroberfläche.

### 12.2 Datenmodell

```typescript
type PlanningResult<T> = {
  data: T | null;
  feedback: PlanningFeedback[];
};

type PlanningFeedback = {
  severity: FeedbackSeverity;
  code: FeedbackCode;
  scope: FeedbackScope;
  range?: DateRange;
  suggestedRange?: DateRange;
  parameters?: Record<string, string | number>;
};

type FeedbackSeverity = "success" | "info" | "warning" | "error";

type FeedbackScope = "SEASON" | "MACROCYCLE" | "MESOCYCLE" | "MICROCYCLE";
```

```typescript
type FeedbackCode =
  | "OPTIMAL"
  | "SHORT_MACROCYCLE"
  | "LONG_MACROCYCLE"
  | "ADDITIONAL_HIGHLIGHT_RECOMMENDED"
  | "INSUFFICIENT_DURATION"
  | "INTRODUCTION_SKIPPED"
  | "TRANSITION_SHORTENED"
  | "TRANSITION_SKIPPED"
  | "PREPARATION_SHORTENED"
  | "MULTIPLE_BASE_PHASES"
  | "NO_HIGHLIGHTS"
  | "INVALID_HIGHLIGHT"
  | "MULTIPLE_HIGHLIGHTS_SAME_WEEK"
  | "SEASON_START_NORMALIZED";
```

### 12.3 Bewertung der Makrozyklusdauer

Die folgenden Grenzwerte beziehen sich auf die Gesamtdauer einschließlich Übergangszyklus und sind vorläufige Implementierungswerte.

| Dauer        | Bewertung                        | Severity |
| ------------ | -------------------------------- | -------- |
| < 4 Wochen   | INSUFFICIENT_DURATION            | error    |
| 4–8 Wochen   | SHORT_MACROCYCLE                 | warning  |
| 9–12 Wochen  | SHORT_MACROCYCLE                 | info     |
| 13–20 Wochen | OPTIMAL                          | success  |
| 21–24 Wochen | LONG_MACROCYCLE                  | info     |
| ≥ 25 Wochen  | ADDITIONAL_HIGHLIGHT_RECOMMENDED | warning  |

`OPTIMAL` bezeichnet eine zeitlich regulär strukturierbare Planung. Eine Aussage über die individuelle sportliche Wirksamkeit ist damit nicht verbunden.

Zusätzliche Hinweise zu gekürzten oder entfallenen Phasen können unabhängig von dieser Bewertung auftreten.

### 12.4 Empfehlung zusätzlicher Highlights

Bei einem Makrozyklus ab 25 Wochen soll der Algorithmus einen geeigneten Zeitraum für ein weiteres Highlight vorschlagen.

Für eine erste Implementierung:

- Möglichst gleichmäßige Aufteilung des bestehenden Makrozyklus.
- Beide entstehenden Makrozyklen sollen möglichst reguläre Längen erreichen.
- Einen Zeitraum von ungefähr zwei Wochen vor bis zwei Wochen nach dem errechneten Mittelpunkt vorschlagen.
- Den Zeitraum auf zulässige Highlightwochen begrenzen.
- Keine automatische Veränderung der eingegebenen Highlights.

Beispiel:

```json
{
  "severity": "warning",
  "code": "ADDITIONAL_HIGHLIGHT_RECOMMENDED",
  "scope": "MACROCYCLE",
  "range": {
    "start": "2027-01-04",
    "end": "2027-08-01"
  },
  "suggestedRange": {
    "start": "2027-03-29",
    "end": "2027-05-02"
  },
  "parameters": {
    "durationWeeks": 30
  }
}
```

## 13. Validierung und Sonderfälle

| Situation                             | Verhalten                              |
| ------------------------------------- | -------------------------------------- |
| Keine Highlights                      | Fehler                                 |
| Ungültiges Datum                      | Fehler                                 |
| Highlight vor Saisonbeginn            | Fehler                                 |
| Unsortierte Highlights                | Automatisch sortieren                  |
| Mehrere Highlights in derselben Woche | Fehler                                 |
| Saisonbeginn nicht montags            | Auf Montag normalisieren, Hinweis      |
| Sehr kurze Makrozyklen                | Phasen gemäß Kürzungsregeln reduzieren |
| Weniger als vier verfügbare Wochen    | Fehler                                 |
| Sehr lange Makrozyklen                | Zusätzliche Grundlagenzyklen erzeugen  |
| Mehr als drei Highlights              | Unterstützen                           |
| Nur ein Highlight                     | Unterstützen                           |
| Jahreswechsel                         | Unterstützen                           |
| Schaltjahr                            | Unterstützen                           |
| Fehlendes Distanzprofil               | Unterstützen                           |
| Fehlende Trainingsetappe              | Unterstützen                           |

Bei einem nicht auflösbaren Fehler wird `data: null` zurückgegeben.

Hinweise und Warnungen verhindern die Generierung einer Saison nicht.

## 14. Beispiel

### Eingabe

```typescript
const config: SeasonConfig = {
  start: "2027-01-04",
  highlights: ["2027-04-10", "2027-07-17"],
  trainingStage: "ABT",
  distanceProfile: "SPRINT",
};
```

### Ergebnis

| Makrozyklus | Beginn     | Highlight  | Ende       |     Dauer |
| ----------- | ---------- | ---------- | ---------- | --------: |
| 1           | 04.01.2027 | 10.04.2027 | 18.04.2027 | 15 Wochen |
| 2           | 19.04.2027 | 17.07.2027 | 01.08.2027 | 15 Wochen |

### Erster Makrozyklus

14 verfügbare Trainingswochen und eine Übergangswoche.

| Phase      | Beginn | Ende   | Wochen |
| ---------- | ------ | ------ | -----: |
| EZ         | 04.01. | 17.01. |      2 |
| GZ1        | 18.01. | 14.02. |      4 |
| GZ2        | 15.02. | 14.03. |      4 |
| VZ         | 15.03. | 28.03. |      2 |
| WZ         | 29.03. | 11.04. |      2 |
| ÜZ         | 12.04. | 18.04. |      1 |
| **Gesamt** |        |        | **15** |

### Zweiter Makrozyklus

13 verfügbare Trainingswochen und zwei Übergangswochen.

| Phase      | Beginn | Ende   | Wochen |
| ---------- | ------ | ------ | -----: |
| EZ         | 19.04. | 02.05. |      2 |
| GZ1        | 03.05. | 20.06. |      7 |
| VZ         | 21.06. | 04.07. |      2 |
| WZ         | 05.07. | 18.07. |      2 |
| ÜZ         | 19.07. | 01.08. |      2 |
| **Gesamt** |        |        | **15** |

## 15. Automatisierte Tests und Invarianten

Für alle gültigen Eingaben müssen folgende Bedingungen erfüllt sein:

- Identische Eingaben erzeugen identische Ergebnisse.
- Die Anzahl der Makrozyklen entspricht der Anzahl der Highlights.
- Jeder Makrozyklus enthält genau ein Highlight.
- Jeder Makrozyklus enthält mindestens einen Grundlagenzyklus und genau einen Wettkampfzyklus.
- Jedes Highlight liegt in der letzten Woche seines Wettkampfzyklus.
- Ein Übergangszyklus liegt immer nach dem Wettkampfzyklus.
- Jeder Zyklus beginnt montags und endet sonntags.
- Jeder Mikrozyklus umfasst genau sieben Kalendertage.
- Kein erzeugter Zyklus hat eine Dauer von null Wochen.
- Die untergeordneten Zyklen decken ihren übergeordneten Zyklus vollständig ab.
- Die Summe aller Mesozyklusdauern entspricht der Makrozyklusdauer.
- Die Summe aller Makrozyklusdauern entspricht der Saisondauer.
- Es entstehen keine zeitlichen Lücken oder Überschneidungen.
- Die Dauer mehrerer Grundlagenzyklen desselben Makrozyklus unterscheidet sich um höchstens eine Woche.
- Optionale Trainingsparameter verändern das zeitliche Ergebnis in dieser Ausbaustufe nicht.

Die Wochenverteilung soll für sämtliche verfügbaren Trainingsdauern von 4 bis mindestens 52 Wochen automatisiert getestet werden.

## 16. Architekturvorgaben

Alle fachlichen Parameter sollen zentral hinterlegt werden, damit die Periodisierungslogik später ohne grundlegenden Umbau angepasst werden kann.

```typescript
const PERIODIZATION_DEFAULTS = {
  minimumMacrocycleWeeks: 4,

  transition: {
    regular: 1,
    seasonEnd: 2,
  },

  introduction: {
    minimum: 2,
    maximum: 3,
  },

  base: {
    minimum: 6,
    target: 8,
    splitThreshold: 8,
    maximumSplitDuration: 6,
  },

  preparation: {
    minimum: 2,
    maximum: 4,
  },

  competition: {
    minimum: 2,
    maximum: 3,
  },

  feedback: {
    shortWarningBelow: 9,
    regularFrom: 13,
    longFrom: 21,
    additionalHighlightFrom: 25,
  },
} as const;
```

Die Berechnungslogik soll unabhängig von UI, Datenbank und Persistenz implementiert werden. Bestehende Datumsbibliotheken und Projektkonventionen sollen genutzt werden.

## 17. Bewusst zurückgestellte Erweiterungen

Folgende Themen sind ausdrücklich für spätere Ausbaustufen vorgesehen:

- Belastungsrhythmisierung innerhalb der Mikro- und Mesozyklen
- Belastungs- und Entlastungswochen
- Trainingsumfang in Metern und Stunden
- Verteilung der Belastungszonen BZ1–8
- Verteilung der Trainingsinhalte
- Differenzierung nach Trainingsetappe und Distanzprofil
- Trainingslager
- Vorbereitungs- und Testwettkämpfe
- Leistungsdiagnostik
- Schulferien und Trainingsunterbrechungen
- Individuelle Anpassungen der automatisch erzeugten Zyklen
- Manuelles Fixieren einzelner Zyklusgrenzen

**Implementierungsziel dieser Iteration ist eine vollständig funktionsfähige, deterministische und automatisiert getestete zeitliche Saisonperiodisierung mit lediglich zwei verpflichtenden Eingabeparametern.**
