# Trainingsplanung – nächste Implementierungsschritte

Stand 24.12.2026 · Rebuild · [Zeitliche Periodisierung](TRAININGSPLANUNG_KONZEPT.md) · [Erweiterung](TRAININGSPLANUNG_ERWEITERUNG.md) · [Gruppenkontext](TRAINING_GROUPS_AND_PLANNING_CONCEPT.md)

## Streamline

Schnelles, intuitives Arbeiten ist ein Abnahmekriterium. Der häufigste Weg braucht so wenig Eingaben und Entscheidungen wie möglich. Eine klare Hauptaktion, vertraute Begriffe und dieselben Komponenten für dieselbe Aufgabe. Zusätzliche Optionen erst bei Bedarf zeigen. Texte streichen, wenn die sichtbaren Daten oder Bedienelemente schon dasselbe sagen.

**Schlank und vollständig** gilt für jeden Slice. Vor dem Bau für jede neue Entität Anlegen, Anzeigen, Ändern und Löschen durchspielen. Auch Abbrechen, den letzten Eintrag entfernen, Abhängigkeiten, gesperrte Daten, Rückkehr und erneutes Anlegen prüfen. Wenn eine Operation fachlich ausgeschlossen ist, den Grund und den vorgesehenen Weg dokumentieren. Eine gelungene Erstanlage allein reicht für die Abnahme nicht aus.

Beim aktuellen Assistenten ist das erste Datumsfeld direkt sichtbar. Wer den letzten gespeicherten Wettkampf entfernt, kann nach Bestätigung alle Zyklen entfernen und die Saison mit ihrem Zeitraum behalten. Löschen eines einzelnen generierten Makros entfernt den zugehörigen Hauptwettkampf und die Unterzyklen. Verbleibende Zyklen werden dabei nicht automatisch verschoben.

## Ausgangspunkt

Die Jahresgruppe hat eine Saisonwurzel in `trainingPlans`. Start und Hauptwettkampftermine genügen. Namen, Trainingsetappe und Distanzprofil sind optional. Der Assistent und die Convex-Mutation verwenden `generateSeason` aus `src/features/training/seasonPeriodization.ts`. Die Zeitachse verwendet in Vorschau und Detailansicht `CycleTimeline`. Datums- und Phasenbeschriftungen kommen aus `planningDates.ts` und `planningModel.ts`.

Ein **Mikrozyklus** ist die konkrete Woche von Montag bis Sonntag. Die bisherige Oberfläche nennt ihn „Planwoche“. Für das wiederverwendbare organisatorische Muster verwenden wir in der Oberfläche **Wochenvorlage**. Vor dem ersten Vorlagen-Slice alle Vorkommen mit Produkt und Trainingsteam abgleichen.

Die aktuelle Neuberechnung prüft die Revisionen beim Öffnen, verlangt eine Bestätigung und behält IDs bei gleichem Typ und Zeitraum innerhalb der Saison. Geänderte Grenzen können neue IDs erzeugen. Das optionale Feld `origin` kennzeichnet neue manuelle und automatisch erzeugte Knoten. Fehlende Herkunft bei Bestandsdaten gilt als unbekannt. Die Bestätigung erlaubt derzeit auch das Ersetzen manueller Zeiträume. Vor dem Anhängen von Trainingsdaten ist deshalb Slice 1 erforderlich.

## 1 · Änderungen vor der Übernahme prüfen

**Trainerziel** – Ich erkenne vor dem Speichern, welche meiner Änderungen betroffen sind.

- In `convex/training.ts` den Abgleich von Bestand und Vorschlag in eine reine Funktion auslagern. Vorschau und Mutation verwenden dieselbe Zuordnung. Unveränderte, verschobene, neue und entfallende Knoten getrennt ausweisen. Wochen über ihren Montag innerhalb der Saison identifizieren.
- Alle Schreibwege einschließlich manuellem Bearbeiten, Löschen, Gruppenkopie und dem älteren `saveMacroPlan` prüfen. Vor Stilllegung des alten Makro-Pfads seine Aufrufer und Tests abgleichen. Neue Funktionen nutzen ausschließlich die gemeinsame Periodisierung.
- Manuelle oder unbekannte Herkunft bei Verlust als Konflikt zurückgeben. Im vorhandenen AlertDialog die betroffenen Zeiträume anzeigen. Bei parallelen Änderungen erneutes Laden anbieten. Geschützte Einheiten dürfen auch durch Löschen eines Elternknotens nicht verloren gehen.
- **Abnahme** – Zwei geöffnete Entwürfe, geändertes Highlight, identische Wiederholung, indirektes Löschen, fremde Organisation und atomarer Abbruch werden isoliert getestet. Browser-Test mit angemeldeter Testorganisation vom Gruppeneinstieg bis zum erneuten Laden ergänzen.

## 2 · Einzelne Trainingseinheiten manuell planen

**Trainerziel** – Ich kann in einer Kalenderwoche mehrere Termine pro Tag anlegen, bearbeiten, verschieben und entfernen, auch ohne Vorlage.

- Vorab mit zwei realen Beispielen entscheiden, ob eine Uhrzeit für manuelle Entwürfe zwingend ist und wie über Mitternacht laufende Termine behandelt werden.
- `trainingSessions` mit Organisations-, Gruppen- und Mikrozyklusbezug, Datum, Startzeit, Dauer, Trainingsart und optionalem Ort vorsehen. Nach Mikrozyklus und Datum indizieren. Eindeutige ID, Revision, Herkunft und Dokumentationsstatus speichern.
- Bestehende Wochenansicht und Dialogkomponenten nutzen. Serverseitig Zugehörigkeit, Datum innerhalb der Woche und positive Dauer prüfen. Bei Wochenwechsel Zielknoten und Datum gemeinsam ändern.
- **Abnahme** – Zwei Termine am Mittwoch, Verschieben über den Jahreswechsel, manuelle Planung ohne Profil sowie gesperrte dokumentierte Einheit. Bei fehlender gültiger Zielwoche bleibt der Ausgangstermin erhalten.

## 3 · Wochenvorlagen anlegen und vererben

**Trainerziel** – Ich hinterlege reguläre Zeiten für die Saison und kann eine Ferienwoche bewusst freihalten.

- Organisationsgebundene `scheduleTemplates` mit Namen und stabilen Slot-IDs. Pro Slot ISO-Wochentag 1–7, lokale Uhrzeit, positive Dauer, Trainingsart und optionaler Ort. Keine konkreten Kalenderdaten.
- Optionale Referenz am Planungsknoten. `resolveScheduleTemplate` sucht von Mikro über Meso und Makro bis zur Saison. Die erste gesetzte Vorlage gilt vollständig. Fehlende Referenz erbt, eine Vorlage mit leerer Slotliste stoppt die Suche. Ohne Treffer bleibt die Woche ungeplant.
- Auswahl und wirksame Quelle am bestehenden Knoten zeigen. Verwendete Vorlagen vor unbeabsichtigtem Löschen schützen.
- **Abnahme** – Saison mit vier Slots, Makro mit zwei Slots, leere Mesovorlage und einzelne Mikrowoche mit eigener Belegung. Referenz entfernen stellt die Vererbung wieder her. Änderungen erzeugen noch keine Termine.

## 4 · Termine aus Vorlagen ableiten

**Trainerziel** – Ich sehe Änderungen vorab und kann einzelne Termine unabhängig von der Vorlage bearbeiten.

- `generateTrainingSessions` ermittelt aus Wochenmontag und Slot konkrete lokale Termine. Zeitpunktumrechnung erst an der Systemgrenze mit einer geeigneten Bibliothek und festgelegter Ortszeitzone. Sommerzeitlücken und doppelte Uhrzeiten explizit behandeln.
- Herkunft über Mikrozyklus, Vorlage, Slot-ID und Vorlagenrevision nachweisen. Beim Abgleich stabile Slot-Identität verwenden. Revisionen dienen der Konfliktprüfung. Manuell entfernte Vorkommen merken, damit sie bei Wiederholung entfernt bleiben.
- **Abnahme** – Erneute Übernahme erzeugt keine Duplikate. Verschobene, entfernte, dokumentierte und abgeschlossene Termine bleiben geschützt. Eine Vorlagenänderung zeigt vor der Übernahme die Differenz.

## 5 · Vorgaben und Workouts getrennt bearbeiten

**Trainerziel** – Ich kann einen Trainingsplan selbst schreiben oder eine Vorgabe mit einem vorhandenen Plan verbinden.

- Zunächst manuelle `TrainingPrescription` und editierbares `Workout` getrennt an eine Einheit binden. Bestehende Übungen und Vorlagen vor einer neuen Bibliothek inventarisieren. Einen übernommenen Entwurf unabhängig von seiner Quelle bearbeiten.
- **Abnahme** – Einheit ohne Vorgabe, Vorgabe ohne Workout, eigenes Workout und nachträglich bearbeitete Kopie funktionieren unabhängig voneinander. Eine neue Vorgabe überschreibt keinen fertigen Plan.

## 6 · Fachliche Automatisierung einzeln freigeben

Erst nach fachlich bestätigten Referenzsaisons folgen getrennte Slices für Belastungsrhythmus, Umfang, Zonen und Trainingsinhalte. Jeder Schritt erhält definierte Eingaben, versionierte Regeln, nachvollziehbare Ergebnisse und eigene Testfälle. Fehlende Trainingszeiten müssen als Konflikt erkennbar sein. Manuelle Planung bleibt auf jeder Ebene möglich. Eine spätere KI-Integration darf nur editierbare Entwürfe liefern.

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
