# Vorbemerkung – Anpassung des nachfolgenden Implementierungsauftrags

Die folgenden Festlegungen haben Vorrang vor allen widersprüchlichen
Anforderungen des nachfolgenden Implementierungsauftrags.

## Externe Aufbereitung historischer Trainingsdaten

Die Interpretation und initiale Aufbereitung bestehender
Trainingsplandokumente soll bewusst außerhalb der Anwendung durch
ChatGPT bzw. Codex erfolgen.

Ein Trainingsplaninterpreter innerhalb der Anwendung ist für diesen
Anwendungsfall nicht erforderlich.

Die externe Aufbereitung umfasst insbesondere:

- Interpretation unstrukturierter Trainingsplandokumente
- Extraktion und Normalisierung von Trainingseinheiten und Serien
- Erkennung wiederkehrender Trainingsstrukturen
- Ableitung parametrisierbarer Trainingsbausteine
- Zusammenführung von Dubletten
- Initiale Ermittlung von Trainerpräferenzen
- Sportfachliche Anreicherung und Klassifizierung der Bausteine
- Erzeugung strukturierter, validierter Importdaten

## Verantwortlichkeiten der Anwendung

Die Anwendung verarbeitet ausschließlich bereits strukturierte
Importdaten und übernimmt anschließend:

- Validierung und Import der aufbereiteten Daten
- Verwaltung der Trainingsbausteinbibliothek
- Verwaltung historischer Trainingspläne
- Verwaltung initialer und gelernter Trainerpräferenzen
- Deterministische Trainingsplangenerierung
- Statistische Auswertung von Trainerkorrekturen
- Kontinuierliche Personalisierung über den Feedback-Loop

Sämtliche regulären Funktionen müssen ohne KI, LLM und externe
KI-Dienste vollständig nutzbar sein.

## Versionierte Importschnittstelle

Definiere ein versioniertes, maschinenlesbares JSON-Importschema
als Schnittstelle zwischen externer Datenaufbereitung und Anwendung.

Das Schema soll insbesondere folgende Daten abbilden können:

- Parametrisierbare Trainingsbausteine
- Wiederverwendbare Trainingsplanstrukturen
- Historische Trainingseinheiten
- Initiale Trainerpräferenzen
- Herkunft und Verlässlichkeit der Informationen
- Fachliche Metadaten und Klassifizierungen

Berücksichtige:

- Stabile Identifikatoren
- Schemaversionierung
- Validierung
- Idempotenten Import
- Partielle Importe
- Schutz bestehender manueller Änderungen
- Unterscheidung zwischen beobachteten und abgeleiteten Eigenschaften

Stelle neben dem Importschema auch Beispieldateien und eine
Dokumentation für die externe Datenaufbereitung bereit.

Erstelle perspektivisch einen eigenständigen Prompt für ChatGPT
bzw. Codex, mit dem sich beliebige historische Trainingsplandokumente
in dieses Importformat überführen lassen.

Das Importschema bildet dabei den verbindlichen Datenvertrag.

## Abgrenzung

Ignoriere alle nachfolgenden Anforderungen, die eine interne
Interpretation unstrukturierter Trainingsplandokumente, eine
automatische Extraktion aus Freitext oder eine KI-Integration
innerhalb der Anwendung voraussetzen.

Ein gegebenenfalls bereits vorhandener Trainingsplaninterpreter
für andere Anwendungsfälle bleibt unverändert erhalten. Es soll
keine neue Abhängigkeit von diesem entstehen.

Die kontinuierliche statistische Personalisierung innerhalb der
Anwendung bleibt ausdrücklich Bestandteil des Implementierungsauftrags.

Ziel ist es, die einmalige, komplexe Wissensextraktion auszulagern
und die Anwendung selbst möglichst schlank, deterministisch,
wartbar und unabhängig von KI-Diensten zu halten.

# Implementierungsauftrag – Deterministische Trainingsplangenerierung und lernende Trainerpräferenzen

## 1. Zielsetzung

Erweitere die bestehende Konzeption der automatischen Saisonplanung
um eine deterministische, erklärbare und selbstverbessernde
Trainingsplangenerierung.

Ziel ist es, auf Grundlage der Saisonperiodisierung, der Planwochen,
der Trainingsvorgaben, der individuellen Trainerpräferenzen und
historischer Trainingspläne konkrete, hochwertige und editierbare
Trainingseinheiten generieren zu können.

Die Verwendung generativer KI soll auf ein Minimum reduziert werden.

Die vollständige Trainingsplangenerierung einschließlich der
Personalisierung muss grundsätzlich ohne LLM, externe KI-Dienste
oder eigenes Modelltraining funktionieren können.

Die Qualität der Vorschläge, ihre praktische Durchführbarkeit und
die Akzeptanz durch erfahrene Trainer haben höchste Priorität.

Die nachfolgenden Anforderungen ergänzen die bereits spezifizierte
Saisonperiodisierung und organisatorische Planung.

## 2. Grundlegende Architektur

Trenne folgende Verantwortlichkeiten:

1. Trainingssteuerung
2. Organisatorische Rahmenbedingungen
3. Sportfachliches Regelwerk
4. Trainingsbausteinbibliothek
5. Trainingsplangenerierung
6. Bewertung und Optimierung
7. Validierung
8. Trainerpräferenzen
9. Historie und Feedback
10. Statistische Personalisierung

Die Komponenten sollen unabhängig voneinander testbar und
schrittweise erweiterbar sein.

Die fachliche Logik soll unabhängig von UI, Persistenz und
externen Diensten implementiert werden.

Verwende bestehende Datenmodelle, Interpreter, Bibliotheken und
Projektkonventionen, soweit sinnvoll.

Vermeide parallele Datenmodelle für bereits vorhandene Konzepte.

## 3. Organisatorische Rahmenbedingungen und Präferenzen

Erweitere das Konzept der Planwochen und TrainingSlots um die
Möglichkeit, organisatorische Bedingungen und inhaltliche
Präferenzen zu hinterlegen.

Unterscheide ausdrücklich zwischen:

### Constraints

Zwingend einzuhaltende Rahmenbedingungen.

Beispiele:

- Verfügbare Trainingszeit
- Verfügbare Wasserfläche
- Bahnlänge
- Anzahl verfügbarer Bahnen
- Gruppengröße
- Materialverfügbarkeit
- Trainingsstätte
- Organisatorische Einschränkungen
- Technische Voraussetzungen der Trainingsgruppe

### Preferences

Bevorzugte, aber grundsätzlich veränderbare Eigenschaften.

Beispiele:

- Bevorzugte Trainingsschwerpunkte
- Bevorzugte Trainingsmethoden
- Bevorzugte Materialien
- Bevorzugte Serienlängen
- Bevorzugte Wiederholungszahlen
- Bevorzugte Pausenformen
- Bevorzugte Abfolge von Trainingsinhalten
- Zu vermeidende Trainingsformen
- Material- und Umbauaufwand

### Objectives

Aus der Trainingssteuerung abgeleitete fachliche Zielsetzungen.

Beispiele:

- Entwicklung der aeroben Ausdauer
- Verbesserung der Schnelligkeit
- Wettkampfspezifische Technik
- Kraftausdauer
- Belastungszone
- Zielumfang
- Zielintensität

Die Trainingsplangenerierung muss alle drei Kategorien
berücksichtigen können.

Organisatorische Constraints dürfen durch gelernte Präferenzen
nicht außer Kraft gesetzt werden.

## 4. Kontextabhängige Präferenzen innerhalb der Planwoche

Ein Trainer soll unterschiedliche Trainingszeiten mit
unterschiedlichen Präferenzen versehen können.

Beispiel einer realen Trainingsgruppe im Rettungssport:

### Mittwoch

- 45 Minuten Wasserzeit
- Hohe Bahnbelegung
- Wenig Zeit für organisatorische Wechsel
- Bevorzugt kontinuierliche und gut organisierbare Serien
- Bevorzugt aerobe Ausdauer und Technik
- Möglichst geringer Materialaufwand
- Möglichst wenig organisatorisch aufwendige Trainingsformen

### Freitag

- 60 Minuten Wasserzeit
- Günstige Gruppengröße und passende organisatorische Bedingungen
- Bevorzugt Puppentraining
- Bevorzugt kurze Sprintserien
- Rettungssportspezifisches Material verfügbar
- Material kann für den folgenden Trainingstag vorbereitet werden

### Samstag

- 75 Minuten Wasserzeit
- Umfangreichere Trainingsinhalte möglich
- Komplexere rettungssportspezifische Trainingsformen
- Gurtrettertraining
- Wiederverwendung des freitags bereitgestellten Materials

Diese Beispiele dürfen nicht fest im Algorithmus kodiert werden.

Sie müssen durch allgemeine, konfigurierbare Eigenschaften und
Präferenzen abbildbar sein.

Die Verteilung der Trainingsziele soll nach Möglichkeit auf Ebene
des gesamten Mikrozyklus erfolgen.

Beispielsweise soll bei einem vorgesehenen Schnelligkeitstraining
zunächst geprüft werden, welche Trainingseinheit der Woche hierfür
besonders geeignet ist.

Berücksichtige perspektivisch auch Abhängigkeiten zwischen
Trainingseinheiten, beispielsweise Materialbereitstellung,
Materialwiederverwendung und notwendige Erholungszeiten.

## 5. Strukturierte Trainingsbausteinbibliothek

Die Trainingsplangenerierung soll auf einer Bibliothek
parametrisierbarer Trainingsbausteine basieren.

Unterscheide zwischen:

- TrainingBlockTemplate: parametrisierbare Vorlage
- TrainingBlock: konkret ausgeprägter Trainingsbaustein
- WorkoutTemplate: wiederverwendbare Struktur einer Einheit
- Workout: vollständig ausgearbeiteter Trainingsplan

Ein Trainingsbaustein beschreibt eine einzelne Serie, Übung oder
zusammengehörige Gruppe von Übungen.

Die vorhandene Repräsentation des Trainingsplaninterpreters soll
nach Möglichkeit als Grundlage dienen.

### 5.1 Eigenschaften eines Trainingsbausteins

Ein Baustein kann unter anderem folgende Eigenschaften besitzen:

- Trainingsziele
- Trainingsmethoden
- Belastungszonen
- Schwimmarten
- Technische Schwerpunkte
- Rettungssportspezifische Disziplinen
- Wiederholungszahlen
- Teilstreckenlängen
- Serienanzahl
- Pausen
- Abgangszeiten
- Intensitätsvorgaben
- Materialbedarf
- Mindestvoraussetzungen
- Organisatorische Anforderungen
- Eignung für unterschiedliche Bahnbelegungen
- Skalierungsmöglichkeiten
- Geschätzter Zeitbedarf
- Zusätzlicher Organisationsaufwand
- Methodische Abhängigkeiten
- Eignung für bestimmte Trainingsetappen und Distanzprofile

Nicht alle Eigenschaften müssen verpflichtend angegeben werden.

### 5.2 Beispiel eines parametrisierten Trainingsbausteins

type TrainingBlockTemplate = {
id: string
objectives: TrainingObjective[]
zones: number[]

repetitions?: {
min: number
max: number
}

distances?: number[]

restSeconds?: {
min: number
max: number
}

equipment?: string[]
suitableLaneOccupancy?: LaneOccupancy[]
}

Beispiel:

{
"id": "aerobic-freestyle-interval",
"objectives": ["AEROBIC_ENDURANCE"],
"zones": [2, 3],
"repetitions": {
"min": 3,
"max": 10
},
"distances": [100, 150, 200, 300, 400],
"restSeconds": {
"min": 10,
"max": 30
},
"equipment": [],
"suitableLaneOccupancy": ["LOW", "MEDIUM", "HIGH"]
}

Mögliche Ausprägungen:

- 6×100 m K, BZ3, P. 15 s
- 4×150 m K, BZ3, P. 20 s
- 3×200 m K, BZ3, P. 20 s

Die zulässigen Parameterkombinationen müssen fachlich geprüft
werden können. Ein freies kartesisches Produkt aller Parameter
ist nicht zwangsläufig sinnvoll.

## 6. Struktur einer Trainingseinheit

Verwende flexible, wiederverwendbare Strukturen für die
Zusammenstellung von Trainingseinheiten.

Mögliche Bestandteile:

- Einschwimmen
- Aktivierung
- Technik
- Schnelligkeit
- Hauptserie
- Ergänzende Serie
- Wettkampfspezifisches Training
- Regeneration
- Ausschwimmen

Nicht jede Einheit muss alle Bestandteile enthalten.

Die Reihenfolge soll durch Trainingsziele, Trainingsmethoden,
Bausteinabhängigkeiten und Trainerpräferenzen beeinflusst werden.

Unterstütze insbesondere:

- Mehrere Hauptserien
- Wiederkehrende Technikblöcke
- Kombinationen verschiedener Schwerpunkte
- Gebrochene Serien
- Wechselnde Intensitäten
- Verschachtelte Serien
- Alternative Trainingsstrukturen
- Rettungssportspezifische Trainingsformen

Vermeide eine einzige fest vorgegebene universelle
Trainingsplanstruktur.

## 7. Deterministische Trainingsplangenerierung

### 7.1 Eingangsdaten

Die Generierung soll perspektivisch folgende Informationen
berücksichtigen können:

- Trainingsetappe
- Distanzprofil
- Trainingsgruppe
- Leistungsniveau
- Trainingsdauer
- Trainingsstätte
- Materialverfügbarkeit
- Bahnbelegung
- Mesozyklustyp
- Position im Mesozyklus
- Belastungscharakter des Mikrozyklus
- Wochenziele
- Zielumfang
- Zielintensität
- Belastungszonenverteilung
- Primäre und sekundäre Trainingsziele
- Vorangegangene Trainingseinheiten
- Bereits geplante nachfolgende Trainingseinheiten
- Explizite Trainerpräferenzen
- Gelernte Trainerpräferenzen
- Vergleichbare historische Trainingspläne

Die meisten dieser Informationen sollen automatisch aus dem
vorhandenen Planungskontext abgeleitet werden.

Vermeide zusätzliche verpflichtende Eingaben, sofern eine
sinnvolle Ableitung möglich ist.

### 7.2 Generierungsablauf

1. Planungskontext ermitteln.
2. Organisatorische Constraints auflösen.
3. Trainingsziele und Zielwerte ermitteln.
4. Passende Trainingsstrukturen auswählen.
5. Geeignete Trainingsbausteine filtern.
6. Fachlich zulässige Bausteinvarianten erzeugen.
7. Mögliche Kombinationen zusammenstellen.
8. Unzulässige Kombinationen verwerfen.
9. Verbleibende Kombinationen bewerten.
10. Die bestbewertete Kombination auswählen.
11. Den vollständigen Trainingsplan validieren.
12. Trainingsplan und maschinenlesbares Feedback zurückgeben.

Konzeptionelle Schnittstellen:

resolveTrainingContext(session, season)

getEligibleBlockTemplates(context)

generateBlockCandidates(template, context)

generateWorkoutCandidates(context, candidates)

evaluateWorkout(workout, context)

validateWorkout(workout, context)

generateWorkout(context): WorkoutGenerationResult

Vermeide die vollständige Enumeration aller theoretisch möglichen
Trainingspläne.

Beginne mit einem überschaubaren deterministischen
Optimierungsverfahren, beispielsweise einer begrenzten Suche mit
frühzeitiger Verwerfung ungeeigneter Kandidaten.

Komplexere Optimierungsverfahren sollen erst eingesetzt werden,
wenn sie für die Qualität oder Laufzeit erforderlich sind.

Identische Eingaben einschließlich Historie, Präferenzstand und
Regelversion müssen reproduzierbare Ergebnisse erzeugen.

Verwende stabile Sortierungen und eindeutige Tie-Breaker.

Optional kann später über einen expliziten Seed eine kontrollierte
Variation ermöglicht werden.

## 8. Sportfachliches Regelwerk

Formalisiere sportfachliches Wissen möglichst über wenige,
allgemeingültige und konfigurierbare Regeln.

Vermeide eine Vielzahl hochspezifischer Sonderfälle.

Unterscheide zwischen:

### Hard Constraints

Ein Verstoß macht einen Trainingsplan unzulässig.

Beispiele:

- Erforderliches Material ist nicht verfügbar.
- Eine Übung ist unter den vorhandenen Bedingungen nicht
  durchführbar.
- Eine zwingende technische Voraussetzung fehlt.
- Eine ausdrücklich definierte Belastungsgrenze wird überschritten.
- Eine zwingende methodische Abhängigkeit wird verletzt.

### Soft Constraints

Ein Verstoß erzeugt eine schlechtere Bewertung, bleibt aber
grundsätzlich zulässig.

Beispiele:

- Abweichung vom gewünschten Zielumfang innerhalb einer Toleranz
- Weniger geeignete Serienlänge
- Erhöhter Materialaufwand
- Unzureichende Variation
- Abweichung von bevorzugten Trainingsmethoden
- Abweichung von bevorzugten Trainingsstrukturen

### Fachliche Regelbereiche

Die Architektur soll folgende Zusammenhänge abbilden können:

- Reihenfolge unterschiedlicher Trainingsreize
- Verhältnis von Belastung und Erholung
- Zusammenhang zwischen Intensität, Dauer und Pause
- Kombination verschiedener Trainingsziele
- Progression
- Wiederholung und Variation
- Belastungsverträglichkeit
- Technische Anforderungen unter Ermüdung
- Alters- und entwicklungsabhängige Anforderungen
- Wettkampfnähe
- Tapering

Nicht ausreichend belegte oder noch nicht spezifizierte
sportfachliche Zusammenhänge dürfen nicht als allgemeingültige
harte Regeln implementiert werden.

Kennzeichne vorläufige Annahmen und halte fachliche Parameter
zentral konfigurierbar.

## 9. Bewertung und Optimierung

Jeder zulässige Trainingsplan erhält eine nachvollziehbare
Bewertung anhand mehrerer Kriterien.

Beispielhafte initiale Gewichtung:

| Kriterium                    | Gewicht |
| ---------------------------- | ------: |
| Erfüllung der Trainingsziele |    30 % |
| Organisatorische Eignung     |    20 % |
| Trainerpräferenzen           |    15 % |
| Progression                  |    15 % |
| Kontinuität                  |    10 % |
| Variation                    |    10 % |

Diese Gewichtungen sind initiale Modellannahmen und müssen
konfigurierbar bleiben.

Normalisiere die Einzelbewertungen, beispielsweise auf einen
Wertebereich von 0 bis 1.

Nicht verfügbare Bewertungskriterien sollen keine unbeabsichtigte
Benachteiligung verursachen.

Harte Constraints werden vor der gewichteten Bewertung geprüft.

Eine hohe Trainerpräferenz darf keine zwingende fachliche oder
organisatorische Anforderung kompensieren.

Konzeptionelles Datenmodell:

type EvaluationCriterion = {
code: string
score: number
weight: number
explanations: string[]
}

type WorkoutEvaluation = {
totalScore: number
criteria: EvaluationCriterion[]
violations: PlanningFeedback[]
}

Die Bewertung soll grundsätzlich erklärbar sein und später in der
Benutzeroberfläche dargestellt werden können.

Beispielsweise:

- Diese Serie passt zum aktuellen Trainingsziel.
- Die gewählte Organisation eignet sich für eine volle Bahn.
- Die Serienlänge entspricht einer bestätigten Trainerpräferenz.
- Die Serie setzt die Progression der Vorwoche fort.
- Die Verwendung dieses Materials reduziert den Umbauaufwand.

## 10. Berücksichtigung historischer Trainingspläne

Historische Trainingspläne sind eine wesentliche Datenquelle für
Personalisierung, Kontinuität und Progression.

Berücksichtige sowohl vollständige Trainingseinheiten als auch
einzelne Trainingsbausteine.

### 10.1 Ähnlichkeitssuche

Vergleichbare historische Trainingspläne sollen anhand
strukturierter Eigenschaften gefunden werden können.

Beispielhafte Kriterien:

- Trainingsgruppe
- Trainingsetappe
- Distanzprofil
- Trainingsdauer
- Trainingsumfang
- Trainingsziel
- Belastungszone
- Mesozyklustyp
- Wochentag
- TrainingSlot
- Materialverfügbarkeit
- Bahnbelegung
- Trainingsmethoden

Eine gewichtete Ähnlichkeitssuche auf strukturierten Daten ist
für die erste Ausbaustufe ausreichend.

Vektordatenbanken, Embeddings und LLM-basierte Retrieval-Verfahren
sind zunächst nicht erforderlich.

### 10.2 Verwendung der Historie

Historische Daten können verwendet werden, um:

- Geeignete Bausteine vorzuschlagen
- Bevorzugte Trainingsstrukturen zu erkennen
- Erfolgreich eingesetzte Serien wiederzuverwenden
- Wiederholungen gezielt zu ermöglichen
- Unbeabsichtigte Monotonie zu reduzieren
- Progressionen fortzuführen
- Typische Umfangs- und Pausenverteilungen zu erkennen
- Individuelle Trainerpräferenzen zu initialisieren

Wiederholungen sind ausdrücklich zulässig und können
trainingsmethodisch erwünscht sein.

Eine reine Neuheitsoptimierung ist zu vermeiden.

## 11. Initialisierung durch bestehende Trainingsplandokumente

Nutze den vorhandenen Trainingsplaninterpreter, um bestehende
Trainingspläne als initiale Datenbasis zu verwenden.

Ziel ist ein Cold Start mit möglichst hoher Qualität, ohne dass
der Trainer zunächst über einen längeren Zeitraum neue Daten
innerhalb der Anwendung erzeugen muss.

Konzeptioneller Ablauf:

1. Bestehende Trainingsplandokumente importieren.
2. Trainingspläne mit dem vorhandenen Interpreter analysieren.
3. Trainingseinheiten und Serien strukturieren.
4. Wiederkehrende Trainingsbausteine erkennen.
5. Ähnliche Bausteine gruppieren.
6. Parametrisierbare Bausteinvorlagen ableiten.
7. Typische Trainingsstrukturen erkennen.
8. Statistische Trainerpräferenzen initialisieren.
9. Unsichere Interpretationen kennzeichnen.
10. Ergebnisse für eine optionale Trainerbestätigung bereitstellen.

Beispielsweise können aus folgenden historischen Serien

- 4×100 m K, BZ3, P. 15 s
- 6×100 m K, BZ3, P. 15 s
- 8×100 m K, BZ3, P. 20 s
- 4×150 m K, BZ3, P. 20 s

gemeinsame Eigenschaften und mögliche Parameterbereiche
abgeleitet werden.

Dabei ist zwischen tatsächlich beobachteten Kombinationen und
algorithmisch abgeleiteten neuen Kombinationen zu unterscheiden.

Historische Trainingspläne belegen zunächst die Verwendung einer
Trainingsform. Sie sind kein automatischer Nachweis ihrer
sportlichen Wirksamkeit.

Der Import soll möglichst deterministisch funktionieren.

KI kann optional zur Interpretation besonders unstrukturierter
oder mehrdeutiger Dokumente eingesetzt werden.

## 12. Globaler Feedback-Loop

Implementiere konzeptionell einen gemeinsamen Feedback-Mechanismus,
der über einzelne Trainingspläne hinaus für sämtliche
Planungsebenen verwendet werden kann.

Der Feedback-Loop soll langfristig die Qualität der Vorschläge
verbessern und deren Anpassungsbedarf reduzieren.

### 12.1 Datenquellen

Berücksichtige folgende Arten von Feedback:

- Explizit hinterlegte Trainerpräferenzen
- Bestätigte Systemvorschläge
- Abgelehnte Systemvorschläge
- Manuelle Änderungen
- Ergänzte Trainingsbausteine
- Entfernte Trainingsbausteine
- Ersetzte Trainingsbausteine
- Veränderte Wiederholungszahlen
- Veränderte Teilstreckenlängen
- Veränderte Pausen
- Veränderte Trainingsumfänge
- Tatsächlich durchgeführte Trainingseinheiten
- Optional später Athletenfeedback
- Optional später Leistungsentwicklung

### 12.2 Unterscheidung der Datenquellen

Unterscheide strikt zwischen:

- Expliziten Trainerentscheidungen
- Implizit beobachtetem Trainerverhalten
- Organisatorisch erzwungenen Änderungen
- Tatsächlicher Trainingsdurchführung
- Sportlicher Wirksamkeit
- Automatisch generierten Vorschlägen

Diese Informationen besitzen unterschiedliche Aussagekraft.

Ein automatisch generierter Trainingsplan darf durch seine bloße
Existenz keine neue Trainerpräferenz erzeugen.

Eine unveränderte Übernahme darf schwächer gewichtet werden als
eine bewusste manuelle Auswahl oder explizite Bestätigung.

Eine ausgefallene Trainingseinheit darf nicht automatisch als
Ablehnung ihrer Inhalte interpretiert werden.

## 13. Erfassung von Änderungen

Speichere die relevanten Unterschiede zwischen einer generierten
und einer vom Trainer bearbeiteten Planung.

Beispiel:

Generiert:

3×200 m K, BZ3, P. 20 s

Übernommen:

6×100 m K, BZ3, P. 15 s

Erkannte Änderungen:

- Teilstreckenlänge reduziert
- Wiederholungszahl erhöht
- Pause reduziert
- Gesamtumfang unverändert
- Belastungszone unverändert

Die Auswertung soll möglichst auf strukturierten Daten erfolgen.

Verwende semantische Unterschiede des Trainingsplanmodells anstelle
eines reinen Textvergleichs.

Konzeptionelles Datenmodell:

type FeedbackObservation = {
id: string
timestamp: string
source: FeedbackSource
scope: PreferenceScope
context: TrainingContext
previousValue?: unknown
resultingValue?: unknown
feature: string
reason?: string
weight: number
}

Eine einzelne Änderung darf mehrere Beobachtungen erzeugen.
Vermeide dabei die mehrfache statistische Gewichtung derselben
Trainerentscheidung.

## 14. Lernende Trainerpräferenzen

Ziel ist eine einfache, statistisch nachvollziehbare
Personalisierung ohne neuronale Netze oder generative KI.

### 14.1 Grundprinzip

Lerne möglichst allgemeine Eigenschaften anstelle einzelner
konkreter Trainingsserien.

Beispiel:

Ungeeignete Generalisierung:

- Der Trainer möchte immer 6×100 m schwimmen.

Sinnvolle Generalisierung:

- Der Trainer bevorzugt bei hoher Bahnbelegung kürzere aerobe
  Teilstrecken.
- Der Trainer bevorzugt für Schnelligkeitstraining lange
  Erholungspausen.
- Der Trainer setzt freitags häufig rettungssportspezifische
  Technik ein.
- Der Trainer bevorzugt bei kurzen Trainingseinheiten wenige
  Materialwechsel.

Diese Eigenschaften sollen auch bei bislang unbekannten
Trainingsbausteinen berücksichtigt werden können.

### 14.2 Gültigkeitsbereich

Präferenzen können auf unterschiedlichen Ebenen gelten:

type PreferenceScope =
| 'COACH'
| 'GROUP'
| 'SEASON'
| 'MACROCYCLE'
| 'MESOCYCLE'
| 'SLOT'
| 'SESSION'

Eine spezifischere explizite Präferenz soll eine allgemeinere
Präferenz übersteuern können.

Gelernte Präferenzen dürfen explizite Trainerentscheidungen nicht
überschreiben.

### 14.3 Datenmodell

type LearnedPreference = {
id: string
scope: PreferenceScope
scopeId: string
feature: string
condition: Record<string, unknown>
preference: Record<string, unknown>
confidence: number
observations: number
status: 'INFERRED' | 'CONFIRMED' | 'REJECTED'
updatedAt: string
}

Ersetze generische Strukturen durch geeignete typisierte
Definitionen, sobald die konkreten Merkmale feststehen.

### 14.4 Statistische Auswertung

Beginne mit einfachen, erklärbaren Verfahren:

- Häufigkeiten
- Gewichtete Häufigkeiten
- Mittelwerte und Mediane
- Verteilungen
- Kontextabhängige Häufigkeiten
- Positive und negative Beobachtungen
- Zeitlich abnehmende Gewichtung
- Mindestanzahl an Beobachtungen
- Konfidenzwerte
- Vergleich mit allgemeineren Präferenzen

Bei wenigen Beobachtungen sollen allgemeine Standardwerte oder
übergeordnete Präferenzen dominieren.

Mit zunehmender Evidenz kann die individuelle Präferenz stärker
berücksichtigt werden.

Vermeide eine zu starke Personalisierung aufgrund einzelner
Änderungen.

Vermeide insbesondere die unkontrollierte Kombination beliebig
vieler Kontextmerkmale.

Beginne mit wenigen relevanten Merkmalen, beispielsweise:

- Trainingsgruppe
- TrainingSlot
- Trainingsziel
- Belastungszone
- Bahnbelegung
- Trainingsdauer
- Mesozyklustyp

Nutze nur dann spezifischere Kontexte, wenn ausreichend
Beobachtungen vorliegen.

### 14.5 Bestätigung durch den Trainer

Das System soll erkannte Präferenzen zur Bestätigung vorschlagen
können.

Beispiel:

„Du hast in 8 der letzten 10 Freitagseinheiten Puppentraining
eingeplant. Soll dies freitags bevorzugt berücksichtigt werden?“

Mögliche Aktionen:

- Bestätigen
- Ablehnen
- Bearbeiten
- Später entscheiden

Bestätigte Präferenzen erhalten eine höhere Verbindlichkeit.

Abgelehnte Präferenzen dürfen nicht unmittelbar erneut
vorgeschlagen werden.

Die Personalisierung soll transparent, korrigierbar und
zurücksetzbar bleiben.

## 15. Vermeidung selbstverstärkender Rückkopplungen

Der Feedback-Mechanismus darf keine unkontrollierte
Selbstbestätigung erzeugen.

Berücksichtige insbesondere folgende Risiken:

- Häufig vorgeschlagene Serien werden zwangsläufig häufiger
  übernommen.
- Selten vorgeschlagene Alternativen erhalten weniger Feedback.
- Trainer akzeptieren Vorschläge möglicherweise aus Zeitgründen.
- Organisatorische Zwänge können wie persönliche Vorlieben wirken.
- Historische Vorlieben können sich ändern.
- Eine hohe Akzeptanz ist kein Nachweis sportlicher Wirksamkeit.

Speichere nach Möglichkeit auch, welche Alternativen tatsächlich
angeboten wurden.

Berücksichtige bei der statistischen Auswertung, wie häufig
eine Option überhaupt zur Auswahl stand.

Erhalte ausreichend Variation und die Möglichkeit, geeignete
Alternativen vorzuschlagen.

Lerne zunächst ausschließlich Trainerpräferenzen und
organisatorische Eignung.

Eine automatische Optimierung anhand sportlicher
Leistungsentwicklung ist eine eigenständige spätere Ausbaustufe.

## 16. Deterministische Validierung

Jeder generierte Trainingsplan muss abschließend unabhängig von
seiner Bewertung validiert werden.

Prüfe unter anderem:

- Rechnerischen Gesamtumfang
- Teilumfänge
- Wiederholungszahlen
- Verschachtelte Serien
- Belastungszonenverteilung
- Verfügbare Trainingszeit
- Geschätzte Schwimmzeit
- Pausenzeiten
- Abgangszeiten
- Materialverfügbarkeit
- Organisations- und Wechselzeiten
- Methodische Abhängigkeiten
- Einhaltung der Trainingsziele
- Vereinbarkeit mit den übrigen Trainingseinheiten

Der Zeitbedarf soll perspektivisch anhand hinterlegter
Schwimmgeschwindigkeiten, Belastungszonen und Erfahrungswerte
geschätzt werden.

Unterscheide zwischen exakt berechenbaren Größen,
Schätzungen und unbekannten Größen.

Eine nicht überprüfbare Anforderung darf nicht als erfolgreich
validiert ausgewiesen werden.

Nutze das bereits vorhandene Konzept des maschinenlesbaren
Planungsfeedbacks.

Wenn keine vollständig zulässige Lösung gefunden wird, gib
nachvollziehbare Konflikte und mögliche Anpassungen zurück.

Lockere niemals stillschweigend harte Constraints.

## 17. Beispiel eines vollständigen Anwendungsfalls

### Planungskontext

- Rettungssport
- AK 13/14
- ABT
- Sprint
- Zweiter Grundlagenzyklus
- Dritte von vier Trainingswochen
- Belastungswoche
- Mittwoch
- 45 Minuten Wasserzeit
- Hohe Bahnbelegung
- Zielumfang 1.900 m
- Schwerpunkt aerobe Ausdauer BZ3
- Nebenschwerpunkt Technik

### Historisch erkannte Präferenzen

- Häufig 300 m Einschwimmen
- Bevorzugt gebrochene Serien
- Kurze aerobe Teilstrecken bei hoher Bahnbelegung
- Wenig Materialwechsel am Mittwoch
- Regelmäßiges Puppentraining am Freitag
- Umfangreichere Trainingsformen am Samstag

### Beispiel eines möglichen Vorschlags

300 m Einschwimmen

6×25 m 12,5 m KBe, 12,5 m K

4×100 m K Technik, P. 15 s

6×100 m K, BZ3, P. 15 s

4×75 m K, BZ3, P. 15 s

150 m Ausschwimmen

Gesamtumfang: 1.900 m

Die konkrete zeitliche Durchführbarkeit ist anhand der
verfügbaren Leistungsdaten zu prüfen.

### Beispiel einer Trainerkorrektur

Der Trainer ersetzt die 6×100 m durch 3×200 m.

Das System speichert die strukturelle Änderung einschließlich
des Planungskontexts.

Eine einzelne Änderung führt noch zu keiner dauerhaften
Anpassung des Trainerprofils.

Wiederholte vergleichbare Entscheidungen können später eine
Anpassung der Bewertung entsprechender Teilstreckenlängen
bewirken.

## 18. Qualitätsmessung

Berücksichtige die spätere Auswertung der Qualität der
generierten Vorschläge.

Mögliche Kennzahlen:

- Anteil unverändert übernommener Trainingspläne
- Anteil übernommener Trainingsbausteine
- Anzahl manueller Änderungen
- Umfang der manuellen Änderungen
- Abweichung von Zielumfang und Zieldauer
- Anzahl verletzter Soft Constraints
- Anzahl nicht lösbarer Planungskonflikte
- Häufigkeit abgelehnter Vorschläge
- Akzeptanz vorgeschlagener Trainerpräferenzen
- Entwicklung des notwendigen Bearbeitungsaufwands

Die Kennzahlen sollen zur Bewertung und Verbesserung der
Generierungsqualität verwendet werden können.

Unterscheide die Akzeptanz eines Vorschlags von seiner
sportfachlichen Qualität und tatsächlichen Trainingswirkung.

## 19. Anforderungen an Tests

Erstelle automatisierte Tests für die jeweils implementierten
Funktionalitäten.

Berücksichtige insbesondere:

- Reproduzierbarkeit
- Einhaltung harter Constraints
- Korrekte Berechnung des Gesamtumfangs
- Korrekte Behandlung von Pausen und Abgangszeiten
- Fehlende Leistungsdaten
- Unvollständige Trainingsbausteine
- Unterschiedliche Planwochen
- Unterschiedliche organisatorische Rahmenbedingungen
- Konflikte zwischen Trainingszielen und Präferenzen
- Vererbung und Überschreibung von Präferenzen
- Abgrenzung verschiedener Trainer und Trainingsgruppen
- Geringe historische Datenmengen
- Widersprüchliche Beobachtungen
- Zeitliche Veränderung von Präferenzen
- Ablehnung gelernter Präferenzen
- Schutz vor selbstverstärkenden Feedback-Loops
- Wiederholten Import derselben Trainingsplandokumente
- Erhalt manueller Änderungen bei Neuberechnung

Verwende repräsentative Trainingspläne als Regressionstests.

## 20. Empfohlene Implementierungsreihenfolge

Die Umsetzung soll ausdrücklich iterativ erfolgen.

### Phase 1 – Grundlagen

- Bestehenden Trainingsplaninterpreter analysieren
- Vorhandene Datenmodelle wiederverwenden
- Trainingsbausteine strukturieren
- Organisatorische Constraints modellieren
- Explizite Trainerpräferenzen modellieren
- Kleine hochwertige Bausteinbibliothek aufbauen

### Phase 2 – Deterministische Generierung

- Trainingskontext auflösen
- Geeignete Bausteine auswählen
- Bausteine parametrisieren
- Vollständige Einheiten zusammenstellen
- Bewertung implementieren
- Validierung implementieren
- Erklärbares Feedback bereitstellen

### Phase 3 – Historische Trainingsplanung

- Historische Trainingspläne importieren
- Serien extrahieren und normalisieren
- Ähnlichkeitssuche implementieren
- Persönliche Bausteinbibliothek ergänzen
- Initiales Trainerprofil ableiten

### Phase 4 – Feedback und Personalisierung

- Generierte und bearbeitete Trainingspläne vergleichen
- Strukturierte Beobachtungen erfassen
- Kontextabhängige Präferenzen ableiten
- Konfidenz und Gewichtung berücksichtigen
- Trainerbestätigung ermöglichen
- Personalisierung in das Ranking integrieren

### Phase 5 – Übergeordnete Optimierung

- Gemeinsame Optimierung mehrerer Trainingseinheiten
- Verteilung der Trainingsziele auf den Mikrozyklus
- Progression über mehrere Mikrozyklen
- Berücksichtigung von Materialabhängigkeiten
- Erweiterte Belastungssteuerung
- Qualitätsmessung und kontinuierliche Verbesserung

### Phase 6 – Optionale KI-Unterstützung

Nur bei nachgewiesenem Mehrwert:

- Interpretation unstrukturierter Dokumente
- Semantische Zuordnung unbekannter Übungen
- Interpretation natürlichsprachlicher Trainerhinweise
- Unterstützung bei der Erstellung neuer Bausteinvorlagen

Für die reguläre Trainingsplangenerierung darf keine
KI-Abhängigkeit entstehen.

## 21. Übergeordnete Entwicklungsprinzipien

- Determinismus vor generativer KI.
- Erklärbarkeit vor intransparenten Bewertungsverfahren.
- Wenige allgemeine Regeln vor vielen spezifischen Sonderfällen.
- Strukturierte Daten vor unstrukturiertem Freitext.
- Eigenschaften lernen, nicht einzelne Trainingspläne auswendig
  lernen.
- Explizite Trainerentscheidungen haben Vorrang vor statistisch
  abgeleiteten Präferenzen.
- Fachliche Regeln und individuelle Vorlieben getrennt behandeln.
- Organisatorische Durchführbarkeit sicherstellen.
- Bestehende Trainingsplandokumente als wertvolle Datenbasis nutzen.
- Manuelle Bearbeitung auf jeder Planungsebene ermöglichen.
- Keine automatische Veränderung abgeschlossener Trainings.
- Keine unnötigen externen Dienste.
- Keine spekulativen Abstraktionen.
- Keine vorschnelle Optimierung.
- Keine unnötige Komplexität.

Das langfristige Ziel ist ein persönlicher, deterministischer
Trainingsplanungsassistent, der die Arbeitsweise des Trainers
zunehmend versteht, dessen wiederkehrende Entscheidungen
automatisiert und fachlich nachvollziehbare Vorschläge erstellt.

Die fachliche Entscheidung verbleibt jederzeit beim Trainer.

## 22. Vorgehen bei der Umsetzung

Analysiere zunächst den bestehenden Projektstand einschließlich
des Trainingsplaninterpreters, der Saisonplanung, der Planwochen
und der vorhandenen Persistenz.

Identifiziere, welche Anforderungen bereits durch bestehende
Komponenten abgedeckt werden.

Erstelle anschließend einen konkreten, inkrementellen
Implementierungsplan mit sinnvoll abgegrenzten und jeweils
funktionsfähigen Ausbaustufen.

Dokumentiere die Zielarchitektur und die noch offenen
sportfachlichen Entscheidungen im Projekt.

Beginne mit der kleinsten sinnvollen, vollständig testbaren
Ausbaustufe.

Implementiere nicht sämtliche beschriebenen Funktionen gleichzeitig.
Halte die erste Implementierung bewusst überschaubar und vermeide
Architekturentscheidungen, die spätere Erweiterungen unnötig
erschweren.
