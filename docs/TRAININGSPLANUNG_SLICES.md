# Trainingsplanung – nächste Implementierungsschritte

Stand 26.12.2026 · Rebuild · [Zeitliche Periodisierung](TRAININGSPLANUNG_KONZEPT.md) · [Erweiterung](TRAININGSPLANUNG_ERWEITERUNG.md) · [Gruppenkontext](TRAINING_GROUPS_AND_PLANNING_CONCEPT.md)

**Nächster Schritt** [Slice 3c · Persönliches Trainingsarchiv und Aufgabenliste](TRAININGSPLANUNG_SLICE_3C.md)

## Streamline

**Vorgemerkter Slice** [TP-STREAMLINE-01 · Einstellungen, Ziele und geführte Ersteinrichtung](TP-STREAMLINE-01.md)

Schnelles, intuitives Arbeiten ist ein Abnahmekriterium. Der häufigste Weg braucht so wenig Eingaben und Entscheidungen wie möglich. Eine klare Hauptaktion, vertraute Begriffe und dieselben Komponenten für dieselbe Aufgabe. Zusätzliche Optionen erst bei Bedarf zeigen. Texte streichen, wenn die sichtbaren Daten oder Bedienelemente schon dasselbe sagen.

**Schlank und vollständig** gilt für jeden Slice. Vor dem Bau für jede neue Entität Anlegen, Anzeigen, Ändern und Löschen durchspielen. Auch Abbrechen, den letzten Eintrag entfernen, Abhängigkeiten, gesperrte Daten, Rückkehr und erneutes Anlegen prüfen. Wenn eine Operation fachlich ausgeschlossen ist, den Grund und den vorgesehenen Weg dokumentieren. Eine gelungene Erstanlage allein reicht für die Abnahme nicht aus.

Beim aktuellen Assistenten ist das erste Datumsfeld direkt sichtbar. Wer den letzten gespeicherten Wettkampf entfernt, kann nach Bestätigung alle Zyklen entfernen und die Saison mit ihrem Zeitraum behalten. Löschen eines einzelnen generierten Makros entfernt den zugehörigen Hauptwettkampf und die Unterzyklen. Verbleibende Zyklen werden dabei nicht automatisch verschoben.

## Ausgangspunkt

Eine Trainingsgruppe kann mehrere Saisons in `trainingPlans` haben. Start und Hauptwettkampftermine genügen. Namen, Trainingsetappe und Distanzprofil sind optional. Der Assistent und die Convex-Mutation verwenden `generateSeason` aus `src/features/training/seasonPeriodization.ts`. Die Zeitachse verwendet in Vorschau und Detailansicht `CycleTimeline`. Datums- und Phasenbeschriftungen kommen aus `planningDates.ts` und `planningModel.ts`.

## Gruppen und Saisons

Eine Gruppe wird organisationsweit mit Namen angelegt. Über **Saison anlegen** wird der erste Zeitraum angelegt, weitere über das Menü der Saison. Der Wechsel erfolgt anhand der genauen Datumsbereiche. Saisons einer Gruppe dürfen sich auch nach einer Neuberechnung nicht überschneiden. Der Assistent, die Revisionsprüfung und die Druckansicht verwenden nur den ausgewählten Teilbaum. Normalwoche, Mitglieder, konkrete Einheiten und persönliche Bibliotheken bleiben bei der Gruppe. Es gibt keine Jahreskopie.

Die Navigation zeigt die Gruppe einmal, wenn eine ihrer Saisons das gefilterte Kalenderjahr berührt. Gruppen ohne Saison bleiben in der Gruppenübersicht unter „Ohne Saison“ erreichbar. Die lokale Einmalmigration hat `trainingGroups.year` entfernt. Für fehlende Saisondaten wurde vor dem Schemawechsel das alte Kalenderjahr als Zeitraum verwendet. Die vorhandene Saison hatte bereits beide Datumsgrenzen. Gruppen mit vorhandenen Saisons oder Einheiten sind vor dem Löschen geschützt.

## Ferienkalender

Unter **Saison bearbeiten → Schulferien anzeigen** ein Bundesland wählen oder die Anzeige ausschalten. Ausschließlich das Bundesland wird als `holidayState` an der Saison gespeichert. `holidayDisplay.ts` ergänzt die Daten erst für die Darstellung. Der Kalender beeinflusst weder Ereignisse noch Verfügbarkeit, Belastung oder Termine. Bei Bedarf separat einen Zeitraum mit konkreter Wirkung anlegen.

Der einmalige Datenabzug in `apps/rebuild/src/features/training/schoolHolidays.json` enthält je Bundesland Beginn, inklusives Ende und Bezeichnung. Quelle ist die [OpenHolidays API](https://www.openholidaysapi.org/), Abfrage vom 26.12.2026 für Deutschland, 2025 bis 2038. Die bearbeitete Datenbank steht unter [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Die Datumsangaben reichen für alle Länder bis Sommer 2030, danach gibt es nur einzelne Einträge bis Mai 2031. Keine Hochrechnung und kein Laufzeitabruf. Allgemeinbildende Schulen, keine Sondertermine der schleswig-holsteinischen Inseln oder beruflichen Schulen in Mecklenburg-Vorpommern. Bewegliche Ferientage sind nicht verlässlich erfasst.

`tests/groupSeasons.test.ts` prüft Jahreswechsel, Überschneidungen, Kalenderabdeckung und unveränderte Wochen. `browser-tests/periodization.spec.ts` prüft Auswahl, Vorschau, Saisonwechsel und Druck.

## Umgesetzt · Vier Slices für die tägliche Arbeit

### 1 · Normalwoche

Jede Trainingsgruppe hat genau eine optionale **Normalwoche**. Sie enthält bis zu 35 Zeitfenster mit Wochentag, Uhrzeit, Dauer in Minuten, Trainingsart und optionalem Ort. Mehrere kollisionsfreie Termine pro Tag sind möglich. Zeitfenster lassen sich anlegen, bearbeiten, kopieren und löschen. Die gesamte Vorlage kann geleert werden. Trainingsstätten sind organisationsweit verfügbar. Persönliche Zeitfensterwünsche sind je Trainer und Trainingsgruppe getrennt. Es gibt keine automatische Übernahme beim Jahreswechsel.

**Normalwoche anwenden** bietet die aktuelle Auswahl, Saison, Makro, Meso und einen eigenen Datumsbereich bis 104 Wochen. Sie zeigt neue Termine und übersprungene Kalenderwochen. Alternativ lassen sich einzelne Ressourcen bestehender zukünftiger Termine aktualisieren. Vorschau und Mutation verwenden dieselbe Berechnung in `convex/schedule.ts`. Die Mutation prüft die Revision der Vorlage und den aktuellen Datenbestand erneut. Wenn zwischenzeitlich jemand eine Woche bearbeitet hat, wird sie ausgelassen.

### 2 · Trainingseinheiten

Eine **Trainingswoche** ist ein konkreter Kalenderzeitraum von Montag bis Sonntag. Im Saisonbaum entspricht sie dem Mikrozyklus. Die **Trainingseinheit** ist ein einzelner Termin. Sie gehört über Gruppen-ID und Datum zur jeweiligen Woche. Dadurch bleiben Termine auch bei neu berechneten, verschobenen oder gelöschten Zyklen erreichbar. Der Wechsel aus einem Mikrozyklus öffnet die entsprechende Trainingswoche. Auch ohne Periodisierung kann ein Trainer Termine erfassen.

- `trainingGroups.normalWeek` und `weekRevision` speichern die Vorlage. `trainingSessions` enthält den Termin mit stabiler ID, Revision, optionaler Zeitfenster-ID und Plantext. `scheduledWeeks` merkt sich bearbeitete Wochen.
- Die Übernahme fügt nur zukünftige Termine ein. Maßgeblich ist Europe/Berlin. Schon ein Termin schützt die gesamte Woche. Nach Verschieben oder Löschen des letzten Termins bleibt die Woche geschützt. Manuelle Einzeländerungen sind ausdrücklich möglich, auch zur Nachpflege vergangener Termine.
- Verschieben erhält ID und Plan. Kopieren übernimmt die Termindaten ohne Plan. Bearbeiten, Löschen und Speichern erfordern die aktuelle Revision. Überschneidungen innerhalb einer Gruppe und Termine über Mitternacht werden abgewiesen.
- Gruppen mit Terminen können weder gelöscht noch in ein anderes Jahr umdatiert werden. Eine Neuberechnung kann manuell geänderte Zyklusgrenzen nach Bestätigung ersetzen. Die konkreten Einheiten und Plantexte werden dabei nicht verändert.

### 3 · Trainingsplan

Ein **Trainingsplan** ist der optionale Inhalt einer Einheit. Der Rebuild übernimmt aus dem Originaleditor die Trennung von Schreiben und Lesen, die Listenfortsetzung und die Tastenkombination Strg/Cmd + Enter. `markdown-it` rendert Vorschau und Leseansicht mit deaktiviertem HTML und deaktivierten Bildern. Überschriften, Listen und Hervorhebungen sind direkt zugänglich. Beim Schließen mit ungespeicherten Änderungen fragt der Editor nach. Plan löschen erhält den Termin. Termin löschen entfernt nach Bestätigung auch seinen Plan.

### 4 · Arbeitsmodus

In der Gruppenliste führt **Training** direkt zur Woche. In der Gruppe stehen **Saison**, **Training** und **Normalwoche** nebeneinander. Der Arbeitsmodus öffnet im laufenden Jahr die aktuelle Woche, in zukünftigen Jahren die erste und in vergangenen Jahren die letzte Woche des Gruppenjahres. Woche und Ansicht stehen im URL-Suchzustand. Pfeile, Datum und Heute wechseln die Woche. Der Link zum nächsten Training öffnet unmittelbar die Lese- oder Schreibansicht. Die gemeinsame Komponente `TrainingWeek` stellt Vorlage und echte Termine dar.

### Prüfnachweis

`tests/schedule.test.ts` prüft Schutz, Zeitzone, Berechtigungen, Revisionen, Parallelzugriff und Erhalt bei Neuberechnung. `browser-tests/week.spec.ts` prüft in drei Breiten die Oberfläche gegen isolierte Convex-Funktionen mit simulierter Sitzung einschließlich Wiederöffnen nach Reload. Die lokale Datenbank enthält dadurch keine Testtermine.

## Umgesetzt · Saisonereignisse

Unter **Saison bearbeiten** einen Wettkampf oder Zeitraum ergänzen. Ein Datum reicht aus. Unter **Details** stehen Enddatum und Wirkung. Für Ferien mit Zusatztraining eine abweichende Normalwoche mit allen gewünschten Zeitfenstern angeben. Sie ersetzt die regulären Zeitfenster nur an den betroffenen Tagen. Für Ferien ohne Training genügt **Kein Training**. Die Saisonansicht und der Ausdruck verwenden dieselbe Ereignisspur, Monatsgrenzen und einen einheitlichen Tagesmaßstab je Darstellung. Einzeltermine liegen in der Tagesmitte. Zeitbalken reichen vom Tagesbeginn bis zum Ende des letzten Tages. Die gemeinsame Komponente `EventStrip` ordnet kollidierende Beschriftungen in getrennten Zeilen an. Vor der Neuberechnung erklärt der Dialog, welche Zyklen betroffen sind und dass die konkrete Wochenplanung erhalten bleibt.

### Daten und Berechnung

- Der gemeinsame Katalog liegt in `src/features/training/seasonEvents.ts`. Die vorhandenen `trainingPlans.highlights` bleiben die einzige Quelle für A. `events` enthält B bis D und besondere Zeiträume. Die Saison gehört genau einer Trainingsgruppe. Altbestände benötigen keine Migration.
- `planSeason` berechnet die Basis aus Beginn und ersten Tagen der A-Wettkämpfe. Die bisherigen Mindestdauern und die Prüfung auf mehrere A in derselben Woche bleiben bestehen. `adjustEvents` schneidet die Ereignisse an den Saisongrenzen zu und liefert datierte Vorgaben mit Ursachen und `PlanningFeedback`. Außerhalb liegende Ereignisse bleiben bearbeitbar. Enddaten zählen mit. Bei mehreren Wochenvorlagen wiederholen sich die Anweisungen nach Wochentag.
- B erlaubt eine Reduktion an den Wettkampftagen. C ist ein Test im laufenden Zyklus, D ein regulärer Trainingsreiz. Die Termine erscheinen im Wochenplan. Es entstehen keine erfundenen Einheiten. Bezeichnungen lösen keine Trainingsänderung aus. Die Vorlage Trainingsausfall wählt „Kein Training“ vor. Die Auswahl ist änderbar.
- `dayEffects` wertet jeden Tag aus der unveränderten Normalwoche und den aktuellen Ereignissen neu aus. Ausfall sperrt automatische Termine. Verschiedene Wochenvorlagen sperren die Übernahme nur an Tagen mit widersprüchlichen Zeitfenstern. Gleiche Zeitfenster werden einmal verwendet. Wettkämpfe bleiben auch bei Ausfall sichtbar. Einschränkung geht vor zusätzlichen Zeiten, Reduktion vor Erhöhung. Bei Sperre entfällt die Belastungsvorgabe. Es gibt weder Verrechnung noch Nachholen.
- Die Verfügbarkeit „eingeschränkt“ oder „zusätzliche Zeiten möglich“ benennt keine konkreten Zeiten. Ohne eigene Woche bleibt das Terminraster erhalten. Belastungsangaben bleiben qualitativ, bis Regeln für Dosierung, Wochenverschiebung und Mesozyklusgrenzen fachlich festgelegt sind.
- `saveSeasonEvents` prüft die Planrevision und lässt Zyklen unberührt. Terminrelevante Änderungen entwerten alte Übernahmevorschauen. Vorschau, Übernahme und selektiver Abgleich verwenden dieselbe Tagesentscheidung. Bereits belegte oder übernommene Wochen werden nicht neu befüllt. Konflikte mit vorhandenen Terminen erfordern manuelle Klärung. Geänderte A-Grenzen bei manuell bearbeiteten Zyklen blockieren die Neuberechnung. Das ausdrücklich bestätigte Entfernen der Periodisierung bleibt eine separate Löschaktion.

### Nachweis

`tests/seasonEvents.test.ts` prüft Reihenfolge, Überschneidungen, Jahresgrenzen, Mindestdauer, alternative Zeitfenster und den Convex-Ablauf von Vorschau bis Löschung einschließlich veralteter Revisionen. `browser-tests/periodization.spec.ts` prüft die Eingabe mit simulierter Speicherung, die Markerposition und den Seitenumbruch. Die vollständige Speicherung wird separat mit isoliertem Convex getestet.

## Später · Erweiterungen nur bei Bedarf

Dynamische Vererbung aus der Normalwoche, mehrere Vorlagen, Kalenderausnahmen, Vorlagen für Plantexte und ein eigener Abschlussstatus sind offen. Vor Einführung von Vererbung muss geklärt sein, ob ein Wechsel der Vorlage jemals bereits angelegte Termine ändern darf. Der aktuelle Schutz gilt bis dahin uneingeschränkt für automatische Übernahmen.

## Später · Fachliche Automatisierung einzeln freigeben

Erst nach fachlich bestätigten Referenzsaisons folgen getrennte Slices für Belastungsrhythmus, Umfang, Zonen und Trainingsinhalte. Jeder Schritt erhält definierte Eingaben, versionierte Regeln, nachvollziehbare Ergebnisse und eigene Testfälle. Fehlende Trainingszeiten müssen als Konflikt erkennbar sein. Manuelle Planung bleibt auf jeder Ebene möglich. Die nächste Stufe verwendet den [aufgelösten Trainingskontext](TRAININGSPLANUNG_VORSCHLAEGE_PLAN.md) für deterministische Entwürfe. Der reguläre Betrieb bleibt KI-frei.

## Verbindliche Quality Gates pro Slice

1. **Vor Beginn** Use Cases, betroffene Screens, vorhandene Domänenlogik und Komponenten im Original und Rebuild abgleichen. Änderungen am Datenmodell und offene Fachentscheidungen festhalten. Legacy-Daten nur in isolierter Kopie prüfen.
2. **Wiederverwendung** Für gleiches Verhalten dieselbe Komponente oder Funktion verwenden. Vor Eigenimplementierungen vorhandene Projektbibliotheken und geeignete etablierte Libraries prüfen. Abweichungen und neue Abhängigkeiten begründen. Keine parallelen Designsysteme.
3. **Bedienung** Vorhandene Layouts, shadcn-Formulare, Dialoge, Bestätigungen und Sonner nutzen. Tastatur, sichtbarer Fokus, verständliche Namen, Fehler, Abbruch, Zurückpfad und Neuladen prüfen. Bei gemeinsamen Änderungen alle aufrufenden Screens einbeziehen.
4. **Technik** In `apps/rebuild` die Befehle `pnpm lint`, `pnpm build`, `pnpm exec tsc --noEmit -p convex/tsconfig.json`, `pnpm test:logic` und `pnpm test:browser` ausführen. Für Mutationen mit `convex-test` Authentifizierung, Organisationsgrenzen, ungültige Daten, Revisionskonflikte und Datenbestand nach Abbruch prüfen.
5. **Visuelle Abnahme** Geänderten Flow bei 375, 768 und 1440 Pixeln aufnehmen und ansehen. Überlauf, Lesbarkeit, Bedienreihenfolge und Zustände kontrollieren. Fixture und authentifizierten End-to-End-Test im Nachweis unterscheiden.
6. **Lokales Backend** Ziel vorab prüfen. Bei freiem Port `pnpm exec convex dev --once --typecheck=enable` verwenden. Bei laufendem lokalen Server `pnpm exec convex run --deployment local --push --typecheck enable --inline-query '1'` verwenden. Mit `pnpm exec convex logs --deployment local --history 10 --success` nachprüfen. Keine Freigabe für Cloud oder Produktion ableiten.
7. **Abschluss** Testumfang, offene Gates und Entscheidungen dokumentieren. Pro fachlichem Slice separat auf `rebuild` committen.

### Nachweis für die zeitliche Planung

Der Browser-Test `browser-tests/periodization.spec.ts` verwendet den echten Assistenten mit simulierter Speicherung. Der Mutationstest `tests/periodizationPersistence.test.ts` nutzt die echte Mutation mit isoliertem Convex-Datenbestand und simulierter Sitzung. Die Screenshots liegen nach dem Lauf unter `apps/rebuild/test-results/periodization-*/`. Der vollständige angemeldete Browserdurchlauf mit Speicherung und Wiederöffnung steht noch aus.
