# Erweiterung der automatischen Saisonplanung

Berücksichtige bei der Architektur der Saisonplanung die nachfolgend
beschriebenen Erweiterungen.

Ziel ist eine schrittweise automatisierbare Trainingsplanung, die von
der zeitlichen Saisonperiodisierung bis zur Generierung konkreter,
editierbarer Trainingspläne reicht.

Die einzelnen Planungsebenen müssen unabhängig voneinander nutzbar
sein. Der Anwender entscheidet selbst, bis zu welcher Detailtiefe er
die Automatisierung nutzen möchte.

## 1. Planungsebenen

Unterscheide drei voneinander unabhängige Planungsdimensionen:

### Zeitliche Planung

- Saison
- Makrozyklen
- Mesozyklen
- Mikrozyklen

Diese Ebene wird durch den bereits spezifizierten
Periodisierungsalgorithmus abgedeckt.

### Organisatorische Planung

- Verfügbare Trainingszeiten
- Trainingsstätten
- Dauer der Trainingseinheiten
- Trainingsarten (Wasser, Kraft, Athletik etc.)
- Regelmäßige und abweichende Wochenbelegungen

### Inhaltliche Planung

- Trainingsziele
- Belastungsrhythmisierung
- Trainingsumfang
- Trainingsintensität
- Belastungszonen
- Trainingsschwerpunkte
- Trainingsmethoden
- Konkrete Trainingspläne

Die organisatorische Planung bildet die Rahmenbedingungen für die
inhaltliche Planung. Automatisch generierte Trainingsinhalte müssen
sich an den tatsächlich verfügbaren Trainingsmöglichkeiten orientieren.

## 2. Planwochen (Schedule Templates)

Eine Planwoche beschreibt eine wiederkehrende organisatorische
Wochenstruktur.

Sie enthält zunächst keine konkreten Trainingsinhalte.

Beispiel:

| Tag | Beginn | Dauer | Trainingsart |
| --- | ------ | ----- | ------------ |
| Mo  | 18:00  | 45    | Athletik     |
| Mi  | 19:15  | 45    | Wasser       |
| Fr  | 20:15  | 60    | Wasser       |
| Sa  | 10:35  | 75    | Wasser       |

Eine Planwoche kann auf unterschiedlichen Ebenen hinterlegt werden:

- Saison: reguläre Trainingszeiten
- Makrozyklus: beispielsweise Sommer- oder Winterbelegung
- Mesozyklus: beispielsweise Ferienbelegung
- Mikrozyklus: beispielsweise Trainingslager oder Sonderbelegung

Es gilt eine hierarchische Vererbung. Die jeweils spezifischste
definierte Planwoche hat Vorrang.

Eine explizit leere Planwoche muss möglich sein, beispielsweise für
eine trainingsfreie Woche.

Einzelne konkrete Trainingseinheiten können anschließend unabhängig
von der zugrunde liegenden Planwoche ergänzt, verschoben, geändert
oder entfernt werden.

Die Änderung einer Planwoche darf manuelle Anpassungen an bereits
erzeugten Trainingseinheiten nicht unkontrolliert überschreiben.

## 3. Referenzdatenmodell

Die folgenden Typen dienen der konzeptionellen Orientierung.
Verwende bestehende Datenmodelle und Projektkonventionen, soweit
diese geeignet sind.

type ScheduleTemplate = {
id: string
name: string
slots: TrainingSlot[]
}

type TrainingSlot = {
id: string
weekday: number // ISO 1 = Montag, 7 = Sonntag
startTime: string
durationMinutes: number
trainingType: TrainingType
locationId?: string
}

type TrainingType =
| 'SWIMMING'
| 'STRENGTH'
| 'ATHLETICS'
| 'OTHER'

Mehrere Trainingseinheiten pro Tag müssen möglich sein.

Planwochen sollen wiederverwendbar und unabhängig von einer konkreten
Kalenderwoche sein.

Unterscheide zwischen:

- ScheduleTemplate: wiederverwendbare Wochenvorlage
- TrainingSlot: wiederkehrendes Zeitfenster
- TrainingSession: konkrete Trainingseinheit mit Datum und Uhrzeit
- TrainingPrescription: inhaltliche Vorgaben für eine Einheit
- Workout: konkret ausgearbeiteter Trainingsplan

## 4. Auflösung der Planwochen

Für jeden Mikrozyklus wird die gültige Planwoche anhand folgender
Priorität bestimmt:

1. Mikrozyklus
2. Mesozyklus
3. Makrozyklus
4. Saison

Ist auf keiner Ebene eine Planwoche definiert, bleibt der
Mikrozyklus organisatorisch ungeplant.

Aus der gültigen Planwoche werden die konkreten Trainingseinheiten
der jeweiligen Kalenderwoche abgeleitet.

Konzeptionelle Schnittstellen:

resolveScheduleTemplate(context): ScheduleTemplate | undefined

generateTrainingSessions(
microcycle,
scheduleTemplate
): TrainingSession[]

applyScheduleTemplates(season): PlanningResult<Season>

## 5. Spätere inhaltliche Trainingsplanung

Die Architektur soll eine spätere automatische Ableitung von
Trainingsvorgaben ermöglichen.

Dabei stehen unter anderem folgende Informationen zur Verfügung:

- Trainingsetappe (GLT, ABT, AST, HLT)
- Distanzprofil (SPRINT, MIDDLE, LONG, ALLROUND)
- Mesozyklustyp
- Position innerhalb des Mesozyklus
- Position innerhalb des Makrozyklus
- Abstand zum nächsten Highlight
- Anzahl verfügbarer Trainingseinheiten
- Dauer der verfügbaren Trainingseinheiten
- Trainingsarten und Trainingsstätten
- Später ergänzbare Leistungs- und Belastungsparameter

Die inhaltliche Planung erfolgt hierarchisch.

### Makrozyklus

- Übergeordnete Entwicklungsziele
- Langfristige Umfangs- und Intensitätsentwicklung
- Wettkampfbezogene Zielsetzungen

### Mesozyklus

- Trainingsschwerpunkte
- Gewichtung der konditionellen Fähigkeiten
- Verteilung der Belastungszonen
- Umfangsentwicklung
- Belastungsrhythmisierung

### Mikrozyklus

- Belastungs- oder Entlastungswoche
- Relativer und absoluter Wochenumfang
- Intensitätsverteilung
- Anzahl belastender Trainingseinheiten
- Verteilung der Trainingsschwerpunkte
- Regenerationszeiten

### Trainingseinheit

- Zielsetzung
- Trainingsschwerpunkte
- Zielumfang
- Belastungszonen
- Trainingsmethoden
- Technische Schwerpunkte

### Workout

- Konkrete Übungen
- Serien
- Wiederholungen
- Streckenlängen
- Pausen
- Abgangszeiten
- Intensitätsvorgaben
- Materialeinsatz
- Technische Hinweise

## 6. Trainingsvorgaben und konkrete Trainingspläne

Trenne die fachliche Vorgabe einer Trainingseinheit von deren
konkreter Ausarbeitung.

Beispiel einer Trainingsvorgabe:

{
"trainingType": "SWIMMING",
"durationMinutes": 60,
"targetDistanceMeters": 2400,
"primaryObjective": "AEROBIC_CAPACITY",
"secondaryObjective": "TECHNIQUE",
"intensityZones": ["BZ3", "BZ4"]
}

Auf Grundlage dieser Vorgabe kann der Trainer:

- einen Trainingsplan selbst schreiben,
- einen vorhandenen Trainingsplan auswählen,
- eine Trainingsvorlage verwenden,
- einen Trainingsplan automatisch generieren lassen,
- einen generierten Trainingsplan individuell bearbeiten.

Perspektivisch soll auch die Generierung konkreter Trainingspläne
durch ein Sprachmodell möglich sein.

Die übergeordnete Trainingssteuerung soll weiterhin deterministisch
und nachvollziehbar funktionieren.

Ein generierter Trainingsplan ist grundsätzlich ein editierbarer
Entwurf. Die fachliche Entscheidung verbleibt beim Trainer.

## 7. Modulare Berechnung

Die Berechnung soll in voneinander getrennte Verarbeitungsschritte
untergliedert werden.

Konzeptionelle Schnittstellen:

generateSeason(config)

applyScheduleTemplates(season)

calculateTrainingLoad(season)

distributeTrainingObjectives(season)

generateTrainingPrescriptions(microcycle)

generateWorkout(trainingSession)

Jeder Verarbeitungsschritt soll unabhängig vom jeweils nachfolgenden
Schritt funktionieren.

Eine Saison muss vollständig nutzbar sein, auch wenn lediglich ihre
zeitliche Struktur berechnet wurde.

Ebenso muss ein Trainer seine Trainingszeiten organisieren und
Trainingspläne manuell erstellen können, ohne die automatische
Belastungssteuerung zu verwenden.

## 8. Manuelle Anpassungen und Neuberechnung

Berücksichtige bereits bei der Architektur:

- Stabile IDs für alle relevanten Entitäten
- Trennung von generierten und manuellen Daten
- Nachvollziehbarkeit der Herkunft eines berechneten Wertes
- Manuelles Überschreiben einzelner Vorgaben
- Späteres Fixieren einzelner Werte und Zyklusgrenzen
- Gezielte Neuberechnung einzelner Planungsebenen
- Erhalt manueller Änderungen bei Neuberechnungen
- Maschinenlesbares Feedback bei Planungskonflikten
- Austauschbare fachliche Berechnungsregeln

Eine erneute Berechnung mit unveränderten Eingabedaten darf keine
Duplikate erzeugen.

Abgeschlossene oder bereits dokumentierte Trainingseinheiten dürfen
durch automatische Neuberechnungen nicht verändert werden.

## 9. Grundsätze der Benutzerführung

Die Anwendung soll mit möglichst wenigen verpflichtenden
Eingabeparametern auskommen.

Zusätzliche Informationen werden erst dann erforderlich, wenn der
Anwender die entsprechende Planungstiefe nutzen möchte.

Die Automatisierung soll auf jeder Ebene optional sein.

Der Trainer soll jederzeit zwischen manueller Planung,
automatischen Vorschlägen und vollständig generierten Entwürfen
wechseln können.

## 10. Aktueller Implementierungsumfang

Diese Beschreibung definiert die fachliche Zielarchitektur und
zukünftige Erweiterbarkeit der Saisonplanung.

Implementiere zunächst ausschließlich den bereits vereinbarten
Funktionsumfang der zeitlichen Periodisierung.

Berücksichtige die späteren Erweiterungen bei der Gestaltung der
Datenmodelle, Schnittstellen und Verantwortlichkeiten.

Implementiere insbesondere noch keine:

- Fachlichen Algorithmen zur Belastungssteuerung
- Automatische Umfangsberechnung
- Automatische Belastungszonenverteilung
- Automatische Trainingsplangenerierung
- KI-Integration
- Vollständige Override- oder Konfliktlösungsmechanismen

Vermeide spekulative Abstraktionen, ungenutzte Services und unnötige
Komplexität.

Ziel ist eine schlanke, funktionierende erste Implementierung, die
sich später schrittweise und ohne grundlegende Architekturänderungen
erweitern lässt.
