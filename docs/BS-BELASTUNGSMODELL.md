# Konfiguration der Hauptserien

BZ 8 wird über `profiles.ts` (speedTargets und Phasenvorgaben), `rules.ts` (sprintAddition und restFor) und `series.ts` (ganze Bahnen) gesteuert.

Die fachlichen Regeln und Rechenbeispiele stehen im [Trainerhandbuch](TRAININGSPLANUNG_REGELWERK.md). Alle Module liegen unter [training/load](../apps/rebuild/src/features/training/load/). Das Modell arbeitet ohne zusätzliche Benutzereingaben. Die Anwendung berechnet Empfehlungen beim Anzeigen und speichert nur die vom Trainer bearbeiteten Pläne.

## Konfiguration

| Aufgabe | Ort | Bedeutung |
|---|---|---|
| Saison und Zyklen | [seasonPeriodization.ts](../apps/rebuild/src/features/training/seasonPeriodization.ts) | PERIODIZATION_DEFAULTS und Wochenverteilung |
| Umfang und Serienbudget | profiles.ts · volumes und profiles | Umfang je Phasendrittel interpoliert. Separate HS-Stützpunkte mit Position 0–1, Serienanteil in Prozent, Teilstrecke in Metern, Zonenkorridor und optionales BZ-Paar für pyramidale Kombinationen |
| Etappe × Phase | profiles.ts · sprintProfiles | Eigene points ersetzen die Kurve einer Phase. steps nach from aufsteigend sortieren. Die letzte erreichte Stufe bestimmt die Charakteristik und die Parameter. share ist hier ein Anteil von 0 bis 1. |
| Schnelligkeitsausdauer | profiles.ts · sa, rules.ts · saSets | Schnelle Meter und Strecken je Etappe, zulässige Wiederholungen. |
| Intensiver Schwerpunkt | profiles.ts · speed, anaerobic, activation | Wiederholungen und schnelle Meter je Bahn, Obergrenzen in Metern für BZ 6 und 7, Mindestabstand in Kalendertagen und Aktivierungslimit |
| Dauer | rules.ts · sessionShare | shareBaseMinutes, shareIncrease und extraShare bestimmen den Anteil je Termin. |
| Terminplanung | week.ts · distribute und placeExtras | Verfügbare Termine, Trainingsziel, Wettkampfnähe, manuelle Zielmeter |
| Schwerpunkte | catalog.ts · focusLabels, rules.ts · sprintAddition, focusTolerance, focusedSprintMeters, saPreferredLength | Je Termin mehrere Präferenzen. [Wirkung und Kombination](TRAININGSPLANUNG_REGELWERK.md#konditionelle-schwerpunkte-je-einheit) |
| Kombination | rules.ts · combinations | focus ist der Schwerpunkt, easy die lockere, medium die zweite Zone des Phasenpaares und speed eine ergänzende Sprintserie, sa eine BZ-7-Ergänzung. Jede Kombination enthält genau einmal focus. |
| Belastungszonen | rules.ts · zones | Arbeitsstrecke, optionale Metergrenze und Wiederholungen je Etappe und BZ. Standard 2–40, bei Sprints bis zum Etappenmaximum aus speedTargets. Die engere Grenze aus Phase und Etappe gilt. |
| Pausen | rules.ts · pauses, restFor | Je BZ gilt die letzte erreichte Streckenstufe in Metern. null kennzeichnet eine wettkampfspezifische Pause. |
| Auswahl | rules.ts · rules | Mindestteilziel für BZ 5, Dauergrenzen in Minuten, Gewichte je Serienzahl, Strecken, Zonen, Toleranz und Wiederholungsgrenzen |
| Arbeitsbogen | macroSheets.ts und macroPdf.ts | Bis zu zehn Wochen pro Seite. Die Zahl der Terminzeilen hängt von den benötigten Hauptserien ab. Konkrete Termine einschließlich leerer Wochen haben Vorrang. Sonst gilt die Normalwoche. Ereignisse bleiben wirksam. |
| Ausgabe | series.ts · proposal | Gemeinsame Texte und Summen für Wochenansicht, Editor und Wochen-PDF |

## Entscheidungsregeln

1. **Profil.** Die Etappe ist optional. Bei offener Etappe oder einem Bestandsprofil außerhalb Sprint greift eine einzelne Basisserie. GLT ohne Sprintprofil und offene Etappen verwenden in VZ und WZ Technik mit 25 % Phasenwert, 50–100 m, 10–20 s und BZ 3. Im ÜZ entfällt die Hauptserie.
2. **Termin.** Jeder verfügbare Wassertermin wird zunächst einzeln anhand von Phasenprofil, Trainingsziel und Wettkämpfen der Kalenderwoche berechnet. Im pyramidalen Sprintprofil verwendet placeExtras die Rollen aus plannedRoles. Gegenseitige Tauschwünsche gehen vor einseitigen Verschiebungen. Die bisherigen schnellen Meter begrenzen die neue Dosierung. Nur wenn beide Serienkombinationen passen, gilt der Tausch. Plantexte bleiben für die Berechnung ohne Bedeutung. Wettkampfwochen sind ausgenommen. Die Bahnanzahl ist rein organisatorisch. Bei fehlender Bahnlänge werden 25 m angenommen.
3. **Aufteilung.** Die höchste zulässige Serienzahl zuerst versuchen. Die Zielmeter jeder Serie ergeben sich aus Gesamtmetern × Terminanteil × Gewicht. Für anteilige Serien ganze Bahnen der Streckenliste im Intervall suchen. Pro Länge die zulässigen Wiederholungszahlen prüfen. allowedReps schließt ungerade Zahlen über fünf aus. regularReps bevorzugt mindestens vier Wiederholungen bei Strecken unter longRepeat. Ohne passende Intervalle ist in BZ 1 und 2 eine durchgehende Strecke möglich. Bei anaeroben Serien ist die Meterobergrenze verbindlich, die Untergrenze sind zwei Wiederholungen. Bei Sprints hat die Wiederholungsvorgabe Vorrang vor Prozentanteilen. Die optionale Sprintserie ist zusätzlich durch ihr Teilbudget plus Toleranz begrenzt.
4. **Auswahl.** Kandidaten nach Abstand zum Teilziel und dann nach weniger Pausen sortieren. Bei Sprints mehr Wiederholungen zuerst. Schwerpunkt vor Ergänzungen prüfen. Bei einer festen Sprinthauptserie zuerst die Ergänzung streichen, bevor die Wiederholungszahl sinkt. Die Summe aller Serien darf das Einheitsziel nicht übersteigen. Freie Meter sind die Differenz zwischen Ziel und tatsächlich vorgeschlagenen ganzen Bahnen.
5. **Dauer.** Die Dauer bestimmt den HS-Anteil, die maximale Serienzahl und im GZ das Sprintziel. Übergang, Wettkampfschutz und Aktivierung behalten ihren Phasenwert. Manuelle Meterziele genügen auch ohne Gruppenreferenz. Pausen sind reine Trainingsvorgaben.
6. **Ausgabe.** Die Ausgabe setzt Sprintserien an die erste Stelle. Die Wochen-PDF enthält ausschließlich Vorschläge für Wassertermine. Der Saisonexport kombiniert auf Wunsch die Kalenderübersicht mit Arbeitsbögen je Makrozyklus. Die Vorschau der Normalwoche ist gekennzeichnet. Die Anzeige lässt sich über VITE_LOAD_PLANNING=off beim Frontend-Build deaktivieren.

## Prüfen

Im Ordner apps/rebuild prüfen pnpm test:logic, pnpm lint, pnpm build und pnpm test:browser die Anwendung. Bei Profiländerungen version in profiles.ts, die Sollwerte in tests/load.test.ts, tests/weekLoad.test.ts und tests/seriesAdvice.test.ts sowie die Beispiele im Handbuch gemeinsam prüfen.
