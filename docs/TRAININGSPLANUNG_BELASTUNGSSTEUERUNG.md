# Implementierungsauftrag – Deterministische Belastungssteuerung

## 1. Zielsetzung

Erweitere die bestehende automatische Saisonperiodisierung um eine
deterministische Belastungssteuerung bis auf Ebene der einzelnen
Trainingseinheit.

Der Trainer soll beim Erstellen eines Trainingsplans unmittelbar
verwendbare, sportfachlich nachvollziehbare Empfehlungen erhalten.

Die konkrete Ausgestaltung der Trainingseinheiten verbleibt vollständig
beim Trainer.

Die Belastungssteuerung soll:

- vollständig ohne KI funktionieren,
- möglichst wenige zusätzliche Eingaben erfordern,
- bestehende Planungsebenen nutzen,
- reproduzierbare Ergebnisse liefern,
- unterschiedliche Trainingsetappen und Distanzprofile unterstützen,
- organisatorische Rahmenbedingungen berücksichtigen,
- individuelle Trainerentscheidungen respektieren,
- später um eine automatische Trainingsplangenerierung erweiterbar sein.

Analysiere zunächst den vorhandenen Projektstand einschließlich
Datenmodell, Saisonperiodisierung, Normalwochen, Saisonereignissen,
Trainingsplaneditor und Druckfunktion.

Integriere die Erweiterung konsistent in die bestehende Architektur.

## 2. Sportfachliche Grundlage

Die Konzeption orientiert sich an:

„Langfristige Ausbildung von Leistungsschwimmern“,
Kapitel F3, Seiten 253–269, insbesondere Abbildungen 239–245.

Folgende Prinzipien bilden die fachliche Grundlage:

- Zyklisierung der Trainingsbelastung.
- Wellenförmige Entwicklung der Belastung.
- Getrennte Betrachtung von Umfang und Intensität.
- Tendenziell gegenläufige Entwicklung von Umfang und Intensität.
- Zunehmende Wettkampfspezifik im Verlauf des Makrozyklus.
- Differenzierung nach Trainingsetappe und Distanzprofil.
- Anpassung an die tatsächlichen Trainingsmöglichkeiten.
- Kontinuierliche Anpassbarkeit durch den Trainer.

### Einleitungszyklus (EZ)

- Wiederaufnahme des systematischen Trainings.
- Zunehmender Trainingsumfang.
- Niedrige bis moderate Intensität.
- Schwerpunkt Technik und aerobe Grundlagen.

### Grundlagenzyklus (GZ)

- Größter Trainingsumfang.
- Entwicklung der allgemeinen und spezifischen aeroben Ausdauer.
- Vergleichsweise lange Serien und Teilstrecken.
- Allmähliche Intensitätssteigerung.
- Kontinuierliche Berücksichtigung der Schnelligkeit.

### Vorbereitungszyklus (VZ)

- Zunehmende Wettkampfspezifik.
- Steigende Intensität.
- Kürzere Teilstrecken.
- Längere Erholungszeiten zwischen Wiederholungen.
- Reduzierung des Gesamtumfangs gegenüber dem Grundlagenzyklus.
- Im ABT beispielhaft 10–15 % Umfangsreduktion.

### Wettkampfzyklus (WZ)

- Individuelle Formausprägung.
- Tapering.
- Weitere Umfangsreduktion.
- Erhalt der wettkampfspezifischen Intensität.
- Im ABT beispielhaft weitere 15–25 % Umfangsreduktion.

### Übergangszyklus (ÜZ)

- Physische und mentale Erholung.
- Reduzierter Umfang und geringe Intensität.
- Alternative Bewegungsformen.
- Optional vollständige Trainingspause.

Die konkreten nachfolgenden Zahlenwerte, Stützpunkte und
Entscheidungsgrenzen sind vorläufige Modellannahmen.

Sie sind keine unmittelbar wissenschaftlich validierten
Dosierungsvorgaben.

Unterscheide in der Dokumentation ausdrücklich zwischen:

1. Literaturbasierten Prinzipien.
2. Trainingspraktischen Empfehlungen.
3. Heuristischen Modellannahmen.

Halte sämtliche sportfachlichen Parameter zentral konfigurierbar.

## 3. Verantwortung der Planungsebenen

### Saison

Definiert die übergeordneten Rahmenbedingungen:

- Trainingsetappe
- Distanzprofil
- Trainingsgruppe
- Referenzumfang
- Saisonereignisse

### Makrozyklus

Definiert den übergeordneten Verlauf bis zum Saisonhighlight.

Die bestehende zeitliche Periodisierung bleibt erhalten.

### Mesozyklus

Definiert die Belastungskurve und die übergeordnete
trainingsmethodische Ausrichtung.

Der Mesozyklustyp bestimmt gemeinsam mit Trainingsetappe und
Distanzprofil das anzuwendende Belastungsprofil.

### Mikrozyklus

Repräsentiert weiterhin eine konkrete Kalenderwoche.

Seine Position innerhalb des Mesozyklus bestimmt die aktuellen
Belastungsvorgaben.

Führe zunächst keine verpflichtenden zusätzlichen Mikrozyklustypen
wie Aufbau-, Belastungs- oder Entlastungswoche ein.

Solche Bezeichnungen können später aus den berechneten Werten
für die Darstellung abgeleitet werden.

### Normalwoche

Definiert die organisatorisch verfügbaren Trainingsmöglichkeiten,
Ressourcen und terminbezogenen Trainerpräferenzen.

### Trainingseinheit

Erhält konkrete, unverbindliche Belastungsempfehlungen.

Der eigentliche Trainingsplan wird weiterhin manuell erstellt.

## 4. Eingabeparameter

Verwende möglichst vollständig die bereits vorhandenen Daten.

### 4.1 Bestehende Parameter

- Trainingsetappe: GLT, ABT, AST, HLT
- Distanzprofil: SPRINT, MIDDLE, LONG, ALLROUND
- Mesozyklustyp
- Mesozyklusdauer
- Aktuelle Woche innerhalb des Mesozyklus
- Position innerhalb des Makrozyklus
- Abstand zum Hauptwettkampf
- Trainingsart
- Trainingsdauer
- Bahnlänge
- Normalwoche
- Ressourcen
- Bahnbelegung
- Trainerpräferenzen
- Wettkämpfe
- Besondere Zeiträume

Verwende die bestehenden fachlichen Typen und IDs.

### 4.2 Neue Eingabe – Referenzumfang

Die einzige zusätzliche verpflichtende Eingabe für die vollständige
meterbasierte Belastungssteuerung ist der Referenzumfang.

Dieser wird auf Ebene der Trainingsgruppe hinterlegt und kann
perspektivisch saisonbezogen überschrieben werden.

Konzeptionelles Datenmodell:

```typescript
type ReferenceVolume = {
  distanceMeters: number;
  durationMinutes: number;
};
```

Beispiel:

```json
{
  "distanceMeters": 2000,
  "durationMinutes": 45
}
```

Definition:

Der Referenzumfang entspricht dem üblichen Gesamtumfang einer
umfangsorientierten Grundlageneinheit bei der angegebenen
Trainingsdauer.

Er beinhaltet:

- Einschwimmen
- Techniktraining
- Hauptserien
- Ergänzende Serien
- Ausschwimmen

Die angegebene Trainingszeit beinhaltet auch Pausen, Erklärungen
und organisatorische Wechsel.

100 % entsprechen einem üblichen, regelmäßig gut realisierbaren
Grundlagenumfang. Es handelt sich nicht um einen maximal
erreichbaren Umfang.

Hilfetext für die Benutzeroberfläche:

„Wie viele Meter schwimmt deine Trainingsgruppe üblicherweise in
einer umfangsorientierten Grundlageneinheit einschließlich
Einschwimmen, Technik und Ausschwimmen?“

Beispiele:

- 1.500 m in 45 Minuten
- 2.000 m in 45 Minuten
- 3.000 m in 60 Minuten

Ermögliche eine einfache Eingabe über zwei Zahlenfelder.

Ist kein Referenzumfang hinterlegt, muss die Anwendung weiterhin
funktionieren. In diesem Fall können relative Empfehlungen angezeigt
werden, jedoch keine vermeintlich präzisen Meterangaben.

### 4.3 Optionale Leistungsparameter

Berücksichtige perspektivisch vorhandene Informationen zu:

- Schwimmgeschwindigkeiten je Belastungszone
- Referenzzeiten
- Individuellen Leistungswerten
- Historischen Trainingsgeschwindigkeiten

Diese Angaben sind zunächst optional.

Aus dem Referenzumfang allein kann keine zuverlässige
Schwimmgeschwindigkeit je Belastungszone abgeleitet werden.

## 5. Ergebnis der Belastungssteuerung

Die Belastungssteuerung liefert für jede geeignete
Wassertrainingseinheit:

- Empfohlenen Gesamtumfang.
- Relativen Umfang gegenüber dem Referenzumfang.
- Eine Empfehlung für eine oder zwei Hauptserien.
- Je Hauptserie einen Belastungskorridor.
- Eine kurze, nachvollziehbare Begründung.
- Maschinenlesbare Hinweise und mögliche Planungskonflikte.

Ein Belastungskorridor enthält:

- Trainingsziel
- Empfohlenen Serienumfang in Metern
- Minimale und maximale Serienlänge
- Minimale und maximale Teilstreckenlänge
- Minimale und maximale Wiederholungspause
- Minimale und maximale Belastungszone
- Optional geschätzten Zeitbedarf

Beispielhafte Darstellung:

Gesamtumfang: ca. 2.400 m (90 %)

Hauptserie 1 – Aerobe Leistungsfähigkeit

- Serienumfang: 800–1.000 m
- Teilstrecken: 100–200 m
- Pause: 15–25 s
- Intensität: BZ3–4

Hauptserie 2 – Schnelligkeit

- Serienumfang: 100–150 m
- Teilstrecken: 12,5–25 m
- Pause: 60–90 s
- Intensität: BZ8

Die Empfehlung beschreibt den gewünschten Trainingsreiz.

Sie legt keine konkreten Übungen, Schwimmarten, Materialien oder
Wiederholungszahlen fest.

## 6. Datenmodell

Die folgenden Typen dienen der konzeptionellen Orientierung.

```typescript
type NumericRange = {
  min: number;
  max: number;
};

type LoadControlPoint = {
  position: number;
  volumeFactor: number;
  mainSetShare: number;
  repetitionMeters: NumericRange;
  restSeconds: NumericRange;
  intensityZones: NumericRange;
};

type LoadProfile = {
  trainingStage: TrainingStage;
  distanceProfile: DistanceProfile;
  mesocycleType: MesocycleType;
  controlPoints: LoadControlPoint[];
};

type MainSetRecommendation = {
  objective: TrainingObjective;
  targetDistanceMeters: number;
  distanceMeters: NumericRange;
  repetitionMeters: NumericRange;
  restSeconds: NumericRange;
  intensityZones: NumericRange;
  estimatedDurationMinutes?: NumericRange;
};

type SessionLoadRecommendation = {
  volumeFactor: number;
  targetDistanceMeters?: number;
  mainSetShare: number;
  mainSets: MainSetRecommendation[];
  timeValidation: "FEASIBLE" | "UNVERIFIED" | "CONFLICT";
  explanations: string[];
  feedback: PlanningFeedback[];
  profileVersion: string;
};
```

Verwende bestehende Datenmodelle für Trainingsziele,
Belastungszonen und Planungsfeedback.

Erweitere diese nur bei tatsächlichem Bedarf.

## 7. Deterministischer Berechnungsalgorithmus

Die Berechnung erfolgt in folgenden Schritten:

1. Planungskontext auflösen.
2. Belastungsprofil bestimmen.
3. Relative Position im Mesozyklus berechnen.
4. Belastungsparameter interpolieren.
5. Saisonereignisse berücksichtigen.
6. Belastung auf verfügbare Trainingseinheiten verteilen.
7. Gesamtumfang skalieren.
8. Anzahl der Hauptserien bestimmen.
9. Belastungskorridore berechnen.
10. Machbarkeit validieren.
11. Empfehlung und Feedback erzeugen.

Konzeptionelle Schnittstellen:

```typescript
resolveTrainingContext(session, season);

resolveLoadProfile(context);

getRelativeMesocyclePosition(context);

interpolateLoadProfile(profile, position);

applyEventAdjustments(load, context);

distributeWeeklyObjectives(microcycle, context);

calculateSessionVolume(load, context);

determineMainSetCount(load, context);

calculateMainSetRecommendations(load, context);

validateLoadRecommendation(recommendation, context);

generateLoadRecommendation(context);
```

Die Berechnungsfunktionen sollen möglichst rein, unabhängig und
deterministisch implementiert werden.

Bei identischen Eingaben müssen identische Ergebnisse entstehen.

## 8. Lookup-Tabellen und Belastungskurven

Verwende zentral definierte Belastungsprofile.

Die Profile werden anhand folgender Dimensionen ausgewählt:

- Trainingsetappe
- Distanzprofil
- Mesozyklustyp

Vermeide eine vollständige Duplikation aller möglichen Kombinationen.

Verwende gemeinsame Basisprofile mit gezielten, konfigurierbaren
Überschreibungen.

Beispielsweise:

1. Allgemeines Basisprofil des Mesozyklustyps
2. Anpassungen der Trainingsetappe
3. Anpassungen des Distanzprofils
4. Optionale kombinierte Spezialprofile

Die spezifischere Definition hat Vorrang.

Jeder Parameter wird über mehrere Stützpunkte entlang der relativen
Position innerhalb des Mesozyklus beschrieben.

Die Stützpunkte bilden bereits die gewünschte Belastungswelle ab.

Verwende keinen zusätzlichen pauschalen Belastungswellenfaktor
und keinen obligatorischen 3:1-Rhythmus.

Dadurch werden doppelte Modulationen vermieden.

### 8.1 Initiale Referenzprofile

Die folgenden Tabellen sind initiale heuristische Referenzwerte
für ABT mit Sprintprofil.

Die Werte sollen zentral hinterlegt, dokumentiert und einfach
anpassbar sein.

Legende:

- Position: relative Position im Mesozyklus
- Umfang: Anteil des Referenzumfangs
- HS: Anteil der Hauptserien am Gesamtumfang
- TS: Teilstrecken in Metern
- Pause: Wiederholungspause in Sekunden
- BZ: Belastungszonen der primären Hauptserie

### Einleitungszyklus

| Position | Umfang |   HS | TS      | Pause | BZ  |
| -------: | -----: | ---: | ------- | ----- | --- |
|      0 % |   60 % | 25 % | 50–100  | 20–30 | 1–2 |
|     50 % |   75 % | 30 % | 50–150  | 15–25 | 2–3 |
|    100 % |   85 % | 35 % | 100–200 | 15–25 | 2–3 |

### Grundlagenzyklus

| Position | Umfang |   HS | TS      | Pause | BZ  |
| -------: | -----: | ---: | ------- | ----- | --- |
|      0 % |   85 % | 40 % | 100–200 | 15–25 | 2–3 |
|     33 % |   95 % | 45 % | 100–200 | 15–20 | 3   |
|     67 % |  105 % | 50 % | 100–200 | 10–20 | 3–4 |
|    100 % |   80 % | 35 % | 100–200 | 20–30 | 2–3 |

### Vorbereitungszyklus

| Position | Umfang |   HS | TS     | Pause  | BZ  |
| -------: | -----: | ---: | ------ | ------ | --- |
|      0 % |   90 % | 35 % | 50–100 | 30–60  | 4–5 |
|     33 % |   85 % | 30 % | 50–100 | 45–90  | 5–6 |
|     67 % |   80 % | 20 % | 25–50  | 60–120 | 6–7 |
|    100 % |   75 % | 15 % | 25–50  | 90–180 | 6–7 |

### Wettkampfzyklus

| Position | Umfang |   HS | TS      | Pause   | BZ  |
| -------: | -----: | ---: | ------- | ------- | --- |
|      0 % |   75 % | 20 % | 25–50   | 60–120  | 5–7 |
|     50 % |   65 % | 15 % | 25–50   | 90–150  | 6–7 |
|    100 % |   55 % | 10 % | 12,5–25 | 120–180 | 7–8 |

### Übergangszyklus

| Position | Umfang |  HS | TS  | Pause | BZ  |
| -------: | -----: | --: | --- | ----- | --- |
|      0 % |   30 % | 0 % | –   | –     | 1   |
|    100 % |   50 % | 0 % | –   | –     | 1–2 |

Der Übergangszyklus benötigt keine obligatorische Hauptserie.

Ein vollständig trainingsfreier Übergangszyklus ist zulässig.

WICHTIG:

Die Intensitätsangaben beschreiben die charakteristische
Hauptbelastung einer geeigneten Schwerpunkteinheit.

Sie dürfen nicht ungeprüft auf jede Trainingseinheit derselben
Woche übertragen werden.

Insbesondere dürfen im VZ und WZ nicht automatisch sämtliche
Trainingseinheiten hochintensive anaerobe Hauptserien erhalten.

## 9. Interpolation

Berechne die relative Position einer Trainingswoche innerhalb
des Mesozyklus.

```typescript
function getRelativePosition(weekIndex: number, totalWeeks: number): number {
  if (totalWeeks <= 1) return 0.5;

  return weekIndex / (totalWeeks - 1);
}
```

weekIndex ist nullbasiert.

Beispiel für vier Wochen:

- Woche 1: 0
- Woche 2: 0,3333
- Woche 3: 0,6667
- Woche 4: 1

Ermittle die beiden benachbarten Stützpunkte und interpoliere
numerische Werte stückweise linear.

```typescript
function lerp(start: number, end: number, progress: number): number {
  return start + (end - start) * progress;
}
```

Der lokale Fortschritt zwischen zwei Stützpunkten ergibt sich aus:

```typescript
const progress = (position - left.position) / (right.position - left.position);
```

Interpoliere:

- Umfangsfaktor
- Hauptserienanteil
- Minimale und maximale Teilstrecken
- Minimale und maximale Pausen

Belastungszonen sind diskrete fachliche Kategorien.

Verwende hierfür die Zone des nächstgelegenen Stützpunktes.
Bei gleichem Abstand verwende den früheren Stützpunkt.

Erzeuge keine gebrochenen Belastungszonen.

Für kurze oder besondere Mesozyklen können explizite
Profilüberschreibungen definiert werden.

Insbesondere:

- Einwöchiger Wettkampfzyklus: Endpunkt verwenden.
- Einwöchiger Übergangszyklus: Anfangspunkt verwenden.
- Einwöchiger Vorbereitungszyklus: mittlerer Stützbereich.
- Zweigeteilter Grundlagenzyklus: beide GZ als eigenständige
  Belastungswellen behandeln.

Verhindere ungültige Interpolationen, Divisionen durch null
und Werte außerhalb des zulässigen Definitionsbereichs.

## 10. Berücksichtigung unterschiedlicher Trainingsetappen

Unterstütze die bereits vorhandenen Trainingsetappen.

### GLT – Grundlagentraining

- Vielseitigkeit und technische Entwicklung priorisieren.
- Keine automatische Vorgabe umfangreicher hochintensiver
  anaerober Serien.
- Kurze Schnelligkeitsreize als eigenständige Trainingsform
  ermöglichen.
- Geringere Spezialisierung.

### ABT – Aufbautraining

- Ausgewogene Grundlagenentwicklung.
- Schwerpunkt Technik und Belastbarkeit.
- Schrittweise Integration spezifischer Belastungen.
- Initiales Referenzprofil gemäß Abschnitt 8.

### AST – Anschlusstraining

- Zunehmende Spezialisierung.
- Stärkere Differenzierung nach Distanzprofil.
- Ausgeprägtere wettkampfspezifische Belastungssteuerung.

### HLT – Hochleistungstraining

- Hoher Individualisierungsbedarf.
- Möglichkeit individueller Belastungsprofile.
- Keine pauschale Erhöhung sämtlicher Belastungsparameter.

Verwende Trainingsetappen nicht als einfache Multiplikatoren
für den Trainingsumfang.

Der absolute Leistungs- und Umfangsunterschied wird bereits
wesentlich über den gruppenspezifischen Referenzumfang abgebildet.

Vermeide eine doppelte Skalierung.

Für nicht ausreichend fachlich spezifizierte Kombinationen
verwende konservative, dokumentierte Basisprofile oder kennzeichne
fehlende Profile.

Übertrage insbesondere die anaeroben Sprintprofile des ABT nicht
ungeprüft auf das GLT.

## 11. Berücksichtigung der Distanzprofile

### SPRINT

- Vergleichsweise kürzere Teilstrecken.
- Größere Bedeutung von Schnelligkeit und anaeroben Belastungen.
- Längere Erholungszeiten bei intensiven Serien.
- Aerobe Grundlagen weiterhin berücksichtigen.

### MIDDLE

- Ausgewogenere Verteilung aerober und anaerober Belastungen.
- Mittlere Teilstreckenlängen.
- Wettkampfspezifische Belastungen abhängig von der Zielstrecke.

### LONG

- Größerer Anteil aerober Trainingsinhalte.
- Tendenziell längere Teilstrecken.
- Größerer Hauptserienanteil bei umfangsorientierten Einheiten.
- Geringere Bedeutung umfangreicher anaerober Serien.

### ALLROUND

- Vielseitige Entwicklung.
- Geringere Spezialisierung.
- Ausgewogene Trainingsreize.

Verwende profilabhängige Überschreibungen der Lookup-Tabellen.

Vermeide pauschale mathematische Verschiebungen der
Belastungszonen, beispielsweise SPRINT = BZ + 1.

Alle nicht fachlich vorgegebenen numerischen Profilvarianten
müssen als vorläufige Heuristiken dokumentiert und separat
überprüfbar sein.

## 12. Saisonereignisse und besondere Zeiträume

Nutze das vorhandene Ereignismodell.

Ereignisse sollen keine zusätzlichen konkurrierenden
Belastungsberechnungen erzeugen.

Die Verarbeitung erfolgt immer auf Grundlage der unveränderten
Basisperiodisierung.

### A-Wettkampf – Saisonhighlight

- Bereits durch die Makro- und Mesozyklusplanung berücksichtigt.
- Keine zusätzliche pauschale Tapering-Reduktion.
- Wettkampftage nicht als normale Trainingstage behandeln.

### B-Wettkampf – Qualifikationswettkampf

- Lokale Reduktion der Belastung im unmittelbaren Vorfeld ermöglichen.
- Kein automatisch erzeugter zusätzlicher Makrozyklus.
- Keine hochbelastende Zusatzserie unmittelbar vor dem Wettkampf.
- Konfigurierbare Anpassung mit nachvollziehbarer Begründung.

### C-Wettkampf – Testwettkampf

- Grundsätzlich in den bestehenden Trainingsverlauf integrieren.
- Als tatsächlichen Belastungsreiz berücksichtigen.
- Gegebenenfalls vergleichbare intensive Trainingseinheiten ersetzen.

### D-Wettkampf – Trainingswettkampf

- Als Bestandteil des Trainings berücksichtigen.
- Keine automatische Formausprägung.

### Ferien

- Tatsächlich gültige Normalwoche verwenden.
- Keine pauschale Belastungsreduktion allein aufgrund der
  Bezeichnung Ferien.

### Trainingslager

- Zusätzliche verfügbare Trainingseinheiten berücksichtigen.
- Zusätzliche Trainingszeit nicht automatisch vollständig in
  zusätzliche Belastung übersetzen.
- Erhöhung des Wochenumfangs nur bei expliziter Vorgabe oder
  bestätigtem Belastungsprofil.

### Trainingsausfall

- Ausgefallene Einheiten entfallen.
- Keine automatische Umverteilung des ausgefallenen Umfangs auf
  verbleibende Einheiten.
- Bei längeren Ausfällen Wiedereinstieg zur Trainerprüfung markieren.

### Prioritäten

1. Tatsächlicher Trainingsausfall und harte Einschränkungen.
2. Manuell fixierte Trainerentscheidungen.
3. Wettkampftermine.
4. Explizite ereignisbezogene Belastungsvorgaben.
5. Reguläres Belastungsprofil.
6. Trainerpräferenzen.

Bei unauflösbaren Konflikten Feedback erzeugen.

Keine unkontrollierte Multiplikation überlappender Reduktionsfaktoren.

Mehrfach vorhandene gleichartige Einschränkungen dürfen nicht zu
einer mehrfachen Reduktion derselben Belastung führen.

## 13. Verteilung auf den Mikrozyklus

Die Belastungssteuerung darf Trainingseinheiten nicht ausschließlich
isoliert betrachten.

Ermittle zunächst alle tatsächlich verfügbaren Trainingseinheiten
der jeweiligen Kalenderwoche.

Unterscheide:

- Wassertraining
- Krafttraining
- Athletiktraining
- Wettkämpfe
- Sonstige Trainingsformen

Die meterbasierte Belastungssteuerung gilt zunächst ausschließlich
für Wassertraining.

Andere Trainingsformen müssen als zusätzlicher Planungskontext
berücksichtigt werden können.

### 13.1 Verteilung der Schwerpunkte

Das Belastungsprofil des Mesozyklus definiert die charakteristische
Hauptbelastung der Woche.

Ermittle geeignete Termine für diese Hauptbelastung anhand von:

- Verfügbarer Trainingsdauer
- Trainingsart
- Terminbezogenen Präferenzen
- Bahnbelegung
- Verfügbarem Material
- Wettkampfnähe
- Benachbarten Belastungen

Verwende ein einfaches deterministisches Ranking.

Bewerte zunächst harte organisatorische Einschränkungen.

Bewerte anschließend weiche Kriterien.

Verwende bei identischer Bewertung eine stabile Sortierung anhand
von Datum, Uhrzeit und ID.

### 13.2 Konservative initiale Verteilungsregel

Bei Trainingsgruppen ohne individuell hinterlegtes Belastungsprofil:

- Intensive Hauptbelastungen ab BZ6 zunächst nur einer besonders
  geeigneten Wassertrainingseinheit pro Woche zuordnen.
- Weitere intensive Einheiten nur nach expliziter Trainerfreigabe
  oder späterer fachlicher Profilerweiterung.
- Wettkämpfe als potenziell intensive Belastung berücksichtigen.
- Nach Möglichkeit keine zwei hochbelastenden Trainingstage
  unmittelbar hintereinander planen.
- Verbleibende Einheiten mit einer ergänzenden aeroben oder
  technischen Orientierung versehen.

Diese Regel ist eine konservative initiale Modellannahme und keine
wissenschaftlich allgemeingültige Belastungsgrenze.

BZ8-Schnelligkeitsreize mit vollständiger Erholung müssen
fachlich von umfangreichen anaeroben Belastungen in BZ6–7
unterschieden werden.

Ordne Intensitäten deshalb nicht ausschließlich anhand ihrer
numerischen Belastungszone.

### 13.3 Beispielgruppe

Mittwoch:

- 45 Minuten
- Hohe Bahnbelegung
- Bevorzugt aerobe Ausdauer und Technik
- Geringer Materialaufwand

Freitag:

- 60 Minuten
- Günstige Gruppengröße
- Bevorzugt Puppe und kurze Sprintserien

Samstag:

- 75 Minuten
- Umfangreichere Trainingsformen
- Komplexere rettungssportspezifische Trainingsinhalte

Die Vorschlagslogik soll bei einem Sprintschwerpunkt nach
Möglichkeit den Freitag berücksichtigen.

Der Samstag kann eine umfangreichere ergänzende Belastung erhalten,
sofern die Belastung des Freitags dies zulässt.

Diese konkreten Wochentage dürfen nicht fest kodiert werden.

## 14. Berechnung des Gesamtumfangs

Berechne zunächst den auf die tatsächliche Trainingsdauer
skalierten Referenzumfang.

```typescript
const referenceMetersPerMinute =
  referenceVolume.distanceMeters / referenceVolume.durationMinutes;

const normalizedSessionVolume =
  referenceMetersPerMinute * session.durationMinutes;

const targetSessionVolume = normalizedSessionVolume * volumeFactor;
```

Beispiel:

Referenzumfang: 2.000 m / 45 Minuten

| Dauer  |   100 % |    90 % |    75 % |
| ------ | ------: | ------: | ------: |
| 45 min | 2.000 m | 1.800 m | 1.500 m |
| 60 min | 2.667 m | 2.400 m | 2.000 m |
| 75 min | 3.333 m | 3.000 m | 2.500 m |

Runde die Ausgabe anschließend auf eine praktikable Distanz.

Standardmäßig auf 50 m, sofern mit der vorhandenen Bahnlänge
vereinbar.

Verwende bei der internen Berechnung zunächst ungerundete Werte.

Die lineare Skalierung ist eine erste Näherung.
Sie garantiert insbesondere bei sehr kurzen, sehr langen oder
intensiven Trainingseinheiten keine tatsächliche Machbarkeit.

Der berechnete Umfang ist ein Orientierungswert.

Eine spätere Zeitvalidierung darf ihn korrigieren oder als
prüfbedürftig kennzeichnen.

## 15. Berechnung des Hauptserienumfangs

Der Hauptserienanteil beschreibt den Anteil der Hauptserien
am Gesamtumfang der Trainingseinheit in Metern.

```typescript
const totalMainSetVolume = targetSessionVolume * mainSetShare;
```

Beispiel:

- Zielgesamtumfang: 3.000 m
- Hauptserienanteil: 40 %
- Gesamter Hauptserienumfang: 1.200 m

Die verbleibenden 1.800 m stehen dem Trainer beispielsweise für
Einschwimmen, Technik, ergänzende Serien und Ausschwimmen zur
Verfügung.

Der Hauptserienanteil beschreibt ausdrücklich einen Meteranteil.

Er beschreibt keinen Zeitanteil.

Eine intensive Serie über 300 m kann mehr Zeit benötigen als eine
aerobe Serie über 1.000 m.

## 16. Entscheidung über eine oder zwei Hauptserien

Empfehle standardmäßig eine Hauptserie.

Eine zweite Hauptserie kann empfohlen werden, wenn:

1. Zwei fachlich unterschiedliche Trainingsziele vorhanden sind.
2. Die organisatorischen Voraussetzungen beider Trainingsziele
   erfüllt sind.
3. Beide Serien einen sinnvoll realisierbaren Mindestumfang haben.
4. Die Trainingsdauer ausreichend ist.
5. Die übergeordnete Belastungssteuerung dies zulässt.
6. Ausreichend Zeit für die übrigen Bestandteile der
   Trainingseinheit verbleibt.

Konservative initiale Heuristik:

- Unter 45 Minuten grundsätzlich eine Hauptserie.
- Ab 45 Minuten zwei Hauptserien nur bei bestätigter zeitlicher
  Machbarkeit.
- Ab 60 Minuten zwei Hauptserien regulär als Kandidat prüfen.
- Ohne zweites Trainingsziel keine künstliche Aufteilung.
- Im Übergangszyklus keine obligatorische Hauptserie.

Die Zeitgrenzen sind konfigurierbar.

Konzeptioneller Algorithmus:

```typescript
function determineMainSetCount(context): 0 | 1 | 2 {
  if (context.isTransition) return 0;

  if (!context.secondaryObjective) return 1;

  if (context.durationMinutes < 45) return 1;

  if (!context.secondaryObjectiveFeasible) return 1;

  if (!context.twoSetsMeetMinimumRequirements) return 1;

  if (context.twoSetsTimeValidation !== "FEASIBLE") {
    return 1;
  }

  return 2;
}
```

Verwende bei fehlender Zeitvalidierung zunächst eine Hauptserie
und kennzeichne die Unsicherheit.

Eine zweite Hauptserie kann alternativ als zusätzlicher,
prüfbedürftiger Vorschlag angeboten werden.

## 17. Aufteilung auf zwei Hauptserien

Verwende als initiale Standardaufteilung:

- Primäre Hauptserie: 65 %
- Sekundäre Hauptserie: 35 %

```typescript
const primaryVolume = totalMainSetVolume * 0.65;

const secondaryVolume = totalMainSetVolume - primaryVolume;
```

Die Aufteilung bezieht sich auf den gemeinsamen Hauptserienumfang.

Beispiel:

- Gesamtumfang: 3.000 m
- Hauptserienumfang: 1.200 m
- Hauptserie 1: ca. 800 m
- Hauptserie 2: ca. 400 m

Diese Aufteilung ist lediglich ein initialer Kandidat.

Bei stark unterschiedlichen Trainingszielen muss eine
zielabhängige Aufteilung möglich sein.

Beispielsweise benötigt eine Schnelligkeitsserie häufig deutlich
weniger Meter als eine aerobe Hauptserie.

Verwende hierfür konfigurierbare zielabhängige Begrenzungen.

Begrenze die sekundäre Serie auf ihren fachlich zulässigen Umfang.

Verteile verbleibende Meter nur dann auf die primäre Serie, wenn
deren Belastungskorridor dies zulässt.

Andernfalls reduziere den gemeinsamen Hauptserienumfang.

Erzwinge keine vollständige Ausschöpfung eines rechnerischen
Meterbudgets.

Jede Hauptserie erhält einen eigenen Belastungskorridor.

## 18. Berechnung der Belastungskorridore

Ermittle zunächst den Zielumfang der jeweiligen Hauptserie.

Erzeuge anschließend einen praktikablen Bereich um diesen Zielwert.

Initiale Heuristik:

```typescript
const minDistance = targetDistance * 0.9;
const maxDistance = targetDistance * 1.1;
```

Die Toleranz ist konfigurierbar.

Runde den Zielwert und die Grenzen auf fachlich und organisatorisch
sinnvolle Distanzen.

Beispiel:

- Ziel: 900 m
- Empfehlung: ca. 800–1.000 m

Verwende für Teilstrecken eine diskrete Menge praktikabler
Schwimmdistanzen.

Beispielsweise:

```typescript
const repetitionDistances = [
  12.5, 25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500,
];
```

Filtere anhand der verfügbaren Bahnlänge und der erlaubten
Trainingsformen.

Teilstrecken unterhalb der Bahnlänge sind möglich, wenn diese
organisatorisch ausdrücklich unterstützt werden.

Gehe nicht grundsätzlich davon aus, dass auf einer 50-m-Bahn
jede 25-m-Wiederholung mit Pause in Bahnmitte realisierbar ist.

Pausen werden auf praktikable Intervalle gerundet:

- Bis 30 Sekunden: 5-Sekunden-Schritte
- 30–90 Sekunden: 5- oder 10-Sekunden-Schritte
- Über 90 Sekunden: 15-Sekunden-Schritte

Bei der Rundung muss stets gelten:

- Minimum <= Maximum
- Keine negativen Werte
- Mindestens eine praktisch realisierbare Kombination aus
  Wiederholungszahl und Teilstreckenlänge

Falls keine Kombination realisierbar ist, prüfe einen benachbarten
zulässigen Korridor oder erzeuge Feedback.

## 19. Zeitliche Machbarkeit

Die zeitliche Machbarkeit ist eine eigenständige Prüfung.

Eine reine Meterberechnung ist insbesondere bei intensiven
Trainingseinheiten unzureichend.

Für eine mögliche Serie:

```typescript
const swimmingSeconds = repetitions * repetitionMeters * paceSecondsPerMeter;

const restingSeconds = Math.max(0, repetitions - 1) * restSeconds;

const totalSeriesSeconds =
  swimmingSeconds + restingSeconds + organizationSeconds;
```

Berücksichtige gegebenenfalls:

- Serienpausen
- Materialwechsel
- Erklärungen
- Bahnbelegung
- Unterschiedliche Schwimmgeschwindigkeiten
- Besondere Trainingsformen

Prüfe für die zeitliche Machbarkeit mögliche konkrete Kombinationen
innerhalb des vorgeschlagenen Belastungskorridors.

Diese Kandidaten dienen ausschließlich der internen Validierung.

Es soll kein konkreter Trainingsplan generiert werden.

Reserviere ausreichend Zeit für:

- Einschwimmen
- Ausschwimmen
- Technik und ergänzende Inhalte
- Organisatorische Wechsel

Verwende hierfür eine konfigurierbare Zeitreserve.

Prüfe außerdem, ob der verbleibende Gesamtumfang in der
verbleibenden Zeit plausibel realisierbar ist.

Unterscheide:

- FEASIBLE: Eine umsetzbare Kombination wurde gefunden.
- UNVERIFIED: Es fehlen erforderliche Informationen.
- CONFLICT: Keine zulässige Kombination wurde gefunden.

Bei Zeitkonflikten zuerst:

1. Optionale zweite Hauptserie entfernen.
2. Hauptserienumfang innerhalb des zulässigen Korridors reduzieren.
3. Zielgesamtumfang reduzieren oder zur Prüfung markieren.
4. Verbleibenden Konflikt transparent kommunizieren.

Verkürze keine methodisch vorgesehenen Erholungspausen allein,
um einen rechnerischen Meterumfang zu erreichen.

Eine verfügbare Trainingszeit muss nicht vollständig mit einer
vorgegebenen Meterzahl ausgeschöpft werden.

## 20. Konsistenz zwischen Wochen- und Einheitenplanung

Berechne nach der Erzeugung der einzelnen Empfehlungen eine
Wochenübersicht.

Diese enthält:

- Verfügbare Wassertrainingszeit
- Anzahl der Wassertrainingseinheiten
- Empfohlenen Wochenumfang
- Anteile der empfohlenen Hauptserien
- Trainingsschwerpunkte
- Verteilung intensiver Belastungen
- Wettkämpfe
- Besondere Ereignisse
- Planungskonflikte

```typescript
const recommendedWeeklyVolume = sum(
  sessionRecommendations.map((session) => session.targetDistanceMeters),
);
```

Der Wochenumfang ergibt sich aus den einzelnen Empfehlungen.

Vermeide eine zweite unabhängige Skalierung auf Wochenebene.

Unterscheide bei der Darstellung:

- Relatives Umfangsziel des Mesozyklus
- Tatsächlich verfügbare Trainingskapazität
- Empfohlenen absoluten Wochenumfang
- Tatsächlich vom Trainer geplanten Umfang

Fehlende Trainingseinheiten dürfen nicht automatisch durch
erhöhten Umfang anderer Trainingseinheiten kompensiert werden.

Fasse Belastungszonen nicht zu einem arithmetischen
Durchschnittswert zusammen.

## 21. Beispielrechnung

Trainingsgruppe:

- AK 13/14
- ABT
- Sprint
- Referenzumfang 2.000 m / 45 Minuten

Normalwoche:

- Mittwoch 45 Minuten
- Freitag 60 Minuten
- Samstag 75 Minuten

Mesozyklus:

- Grundlagenzyklus
- Vier Wochen
- Aktuell Woche 2

Interpoliertes Belastungsprofil:

- Umfang: 95 %
- Hauptserienanteil: 45 %
- Teilstrecken: 100–200 m
- Pausen: 15–20 s
- Belastungszone: BZ3

Rechnerische Basisempfehlung vor individuellen Anpassungen:

| Tag |  Dauer | Gesamtumfang | Hauptserienumfang |
| --- | -----: | -----------: | ----------------: |
| Mi  | 45 min |      1.900 m |         ca. 850 m |
| Fr  | 60 min |      2.550 m |       ca. 1.150 m |
| Sa  | 75 min |      3.150 m |       ca. 1.400 m |

Die terminbezogenen Präferenzen und die Verteilung der
Wochenschwerpunkte können diese Basisempfehlungen verändern.

Beispielsweise kann Freitag bei entsprechendem Wochenziel eine
zusätzliche Schnelligkeitsserie erhalten.

Die Zeitvalidierung entscheidet anschließend über die tatsächliche
Realisierbarkeit.

## 22. Darstellung beim Schreiben des Trainingsplans

Integriere die Belastungsempfehlung direkt in den bestehenden
Trainingsplaneditor.

Die Empfehlung soll während des Schreibens schnell zugänglich sein,
ohne den eigentlichen Editor zu dominieren.

Bevorzuge eine kompakte, einklappbare Darstellung.

Beispiel:

### Trainingsempfehlung

GZ2 · Woche 2/4 · ABT · Sprint

Gesamtumfang: ca. 2.400 m · 90 %

| Hauptserie      | Umfang      | Teilstrecken | Pause   | BZ  |
| --------------- | ----------- | ------------ | ------- | --- |
| Aerobe Ausdauer | 800–1.000 m | 100–200 m    | 15–25 s | 3–4 |
| Schnelligkeit   | 100–150 m   | 12,5–25 m    | 60–90 s | 8   |

Kurze Begründung:

„Schwerpunkt aerobe Leistungsfähigkeit.
Ergänzender Schnelligkeitsreiz aufgrund der Wochenplanung.“

Zusätzliche Informationen über eine aufklappbare Detailansicht:

- Herkunft der Empfehlung
- Referenzumfang
- Umfangsfaktor
- Position im Mesozyklus
- Einfluss von Saisonereignissen
- Berücksichtigte Präferenzen
- Status der Zeitvalidierung

Wenn der vorhandene Editor den tatsächlich geplanten Umfang
berechnen kann, zeige einen optionalen Soll-Ist-Vergleich.

Beispiel:

- Empfohlen: ca. 2.400 m
- Geplant: 2.300 m
- Differenz: −100 m

Abweichungen sind grundsätzlich erlaubt.

Vermeide unnötige Warnmeldungen bei geringfügigen Abweichungen.

Es soll keine automatische Änderung des manuell geschriebenen
Trainingsplans erfolgen.

Verwende vorhandene UI-Komponenten, Designkonventionen,
Internationalisierung und responsive Darstellung.

## 23. Darstellung in der Saison- und Wochenplanung

Ergänze die bestehende Saison- bzw. Mikrozyklusdarstellung um
kompakte Belastungsinformationen, sofern dies ohne grundlegenden
Umbau möglich ist.

Beispielsweise:

- Relativer Umfang in Prozent
- Empfohlener Wochenumfang in Metern
- Charakteristische Intensitätsbereiche
- Trainingsschwerpunkte
- Abweichungen aufgrund besonderer Ereignisse

Falls eine bestehende grafische Saisonübersicht vorhanden ist,
kann der relative Umfang als Belastungskurve dargestellt werden.

Unterscheide optisch zwischen geplantem Umfang und empfohlenem
Umfang.

Keine neue umfangreiche Dashboard-Architektur entwickeln.

## 24. Druck und Export

Erweitere die bestehende Druckansicht des Trainingsplans optional
um die Belastungsempfehlung.

Ermögliche nach Möglichkeit eine einfache Option:

„Trainingsempfehlung mitdrucken“

Die Druckdarstellung soll:

- kompakt,
- auch in Graustufen lesbar,
- platzsparend,
- ohne interaktive Elemente,
- mit vorhandenen Seitenumbrüchen kompatibel sein.

Beispiel:

Trainingsempfehlung · GZ2 · Woche 2/4

Gesamt: ca. 2.400 m

HS1: 800–1.000 m · TS 100–200 m · P. 15–25 s · BZ3–4
HS2: 100–150 m · TS 12,5–25 m · P. 60–90 s · BZ8

Die Empfehlung darf das bestehende Trainingsplanlayout nicht
unnötig verändern.

Verwende vorhandene Druck- und Exportmechanismen.

Falls die Druckintegration einen unverhältnismäßigen
Architekturumbau erfordert, dokumentiere sie als separaten,
klar abgegrenzten Folgeschritt.

## 25. Maschinenlesbares Feedback

Verwende das bestehende PlanningFeedback-Modell.

Ergänze bei Bedarf Feedbackcodes wie:

```typescript
type LoadFeedbackCode =
  | "MISSING_REFERENCE_VOLUME"
  | "MISSING_LOAD_PROFILE"
  | "FALLBACK_LOAD_PROFILE"
  | "MISSING_PACE_DATA"
  | "TIME_ESTIMATE_UNVERIFIED"
  | "INSUFFICIENT_SESSION_TIME"
  | "MAIN_SET_NOT_FEASIBLE"
  | "SECONDARY_SET_SKIPPED"
  | "VOLUME_ADJUSTED"
  | "EVENT_LOAD_ADJUSTMENT"
  | "RECOVERY_REVIEW_REQUIRED"
  | "INCOMPATIBLE_POOL_LENGTH"
  | "CONFLICTING_TRAINING_OBJECTIVES"
  | "MANUAL_OVERRIDE";
```

Jede relevante automatische Anpassung muss nachvollziehbar sein.

Die Benutzeroberfläche soll verständliche, lokalisierte Texte
aus den strukturierten Feedbackdaten erzeugen.

## 26. Manuelle Anpassungen und Neuberechnung

Die Belastungsempfehlung ist grundsätzlich von der tatsächlich
geplanten Trainingseinheit zu trennen.

Unterscheide:

- Automatisch berechnete Empfehlung
- Manuell angepasste Zielvorgaben
- Tatsächlich geschriebener Trainingsplan
- Später tatsächlich durchgeführtes Training

Eine Neuberechnung darf:

- keine manuellen Trainingspläne überschreiben,
- keine abgeschlossenen Einheiten verändern,
- keine manuellen Zielvorgaben unbemerkt entfernen,
- keine doppelte Anpassung vorhandener Faktoren verursachen.

Berücksichtige bereits bestehende Mechanismen für stabile IDs,
manuelle Overrides und Planungsstände.

Berechne Empfehlungen möglichst als abgeleitete Daten aus dem
aktuellen Planungskontext.

Versioniere die fachlichen Belastungsprofile, damit historische
Empfehlungen bei Bedarf reproduzierbar bleiben.

## 27. Automatisierte Tests

Implementiere Unit- und Integrationstests für die gesamte
Berechnungslogik.

### Interpolation

- Einwöchige Mesozyklen
- Zweiwöchige Mesozyklen
- Dreiwöchige Mesozyklen
- Vierwöchige Mesozyklen
- Sechs- und achtwöchige Grundlagenzyklen
- Exakte Stützpunkte
- Zwischenwerte
- Ungültige Eingaben

### Volumenberechnung

- Unterschiedliche Referenzumfänge
- Unterschiedliche Trainingsdauern
- Unterschiedliche Umfangsfaktoren
- Fehlender Referenzumfang
- Rundung
- Sehr kurze Trainingseinheiten
- Abweichende Bahnlängen

### Hauptserien

- Keine Hauptserie im Übergangszyklus
- Eine Hauptserie
- Zwei unterschiedliche Trainingsziele
- Zu geringe Trainingsdauer
- Unzureichende Zeit für zwei Hauptserien
- Hochintensive Serien mit langen Pausen
- Fehlende Geschwindigkeitsdaten
- Unzulässige Teilstrecken
- Nicht realisierbare Kombinationen

### Wochenplanung

- Unterschiedliche Anzahl an Trainingseinheiten
- Fehlende Normalwoche
- Trainingsfreie Woche
- Mehrere Trainingseinheiten an einem Tag
- Benachbarte intensive Trainingstage
- Terminbezogene Trainerpräferenzen
- Wettkampf statt Training
- Trainingslager
- Ferien
- Trainingsausfall
- Überlappende Ereignisse

### Invarianten

Für alle gültigen Eingaben muss gelten:

- Identische Eingaben ergeben identische Empfehlungen.
- Kein NaN und keine unendlichen Werte.
- Keine negativen Umfänge oder Pausen.
- Belastungszonen sind ganzzahlig zwischen 1 und 8.
- Minimum ist niemals größer als Maximum.
- Der Umfang der empfohlenen Hauptserien überschreitet nicht
  den Gesamtumfang.
- Zeitlich ungeprüfte Empfehlungen werden nicht als validiert
  ausgegeben.
- Eingabedaten werden nicht mutiert.
- Manuelle Trainingspläne bleiben unverändert.
- Bestehende Saisonperiodisierung bleibt funktionsfähig.

## 28. Bewusste Abgrenzung

Nicht Bestandteil dieses Implementierungsauftrags sind:

- Automatische Generierung vollständiger Trainingspläne
- Auswahl konkreter Schwimmübungen
- Automatische Auswahl von Schwimmarten und Materialien
- Automatische Generierung konkreter Wiederholungsserien
- Trainingsbausteinbibliothek
- Statistisch gelernte Trainerpräferenzen
- Historische Dokumenteninterpretation
- KI-Integration
- Individuelle physiologische Leistungsdiagnostik
- Automatische medizinische Belastungsfreigaben
- Vollständige Belastungssteuerung des Krafttrainings

Die Architektur soll diese Erweiterungen weiterhin ermöglichen.

## 29. Umsetzung und Prioritäten

Setze die Erweiterung in überschaubaren, funktionsfähigen
Teilschritten um.

### Priorität 1

- Referenzumfang
- Belastungsprofile
- Interpolation
- Relative und absolute Umfangsberechnung
- Automatisierte Tests

### Priorität 2

- Wochenbezogene Schwerpunktverteilung
- Hauptserienempfehlungen
- Belastungskorridore
- Ereignisanpassungen
- Zeitvalidierung und Feedback

### Priorität 3

- Integration in den Trainingsplaneditor
- Kompakte Darstellung in der Wochenplanung
- Optionale Druckintegration
- Dokumentation

Implementiere die beschriebenen Funktionen vollständig, soweit
der bestehende Projektstand dies ermöglicht.

Dokumentiere die zentralen sportfachlichen Modellannahmen in einer
eigenständigen, für Trainer und Entwickler lesbaren Datei.

Stelle insbesondere sicher, dass die Lookup-Tabellen und
Berechnungsregeln später fachlich überarbeitet werden können,
ohne die Architektur oder Benutzeroberfläche ändern zu müssen.

Vermeide unnötige Abstraktionen, externe Abhängigkeiten und
umfangreiche neue Konfigurationsoberflächen.

Das Ziel ist eine unmittelbar praxistaugliche, nachvollziehbare
Belastungsempfehlung mit minimalem Eingabeaufwand, die dem Trainer
beim Schreiben seiner Trainingseinheiten konkrete Orientierung gibt.
