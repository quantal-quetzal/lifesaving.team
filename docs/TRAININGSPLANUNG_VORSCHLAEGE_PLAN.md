# Trainingsvorschläge und Feedback · Umsetzung im Rebuild

## Ausgangslage und Grenze

Der ursprüngliche Editor in `src/client/coach` zerlegt Text mit `markdown.ts`, `series.ts` und `interpretation.ts` in Lesarten, Strecken, Pausen und Abgänge. Diese Logik bleibt im Original. Nach der Vorbemerkung im [Auftrag](TRAININGSPLANUNG_VORSCHLÄGE_UND%20FEEDBACK.md) erfolgt die einmalige Aufbereitung extern. Im Rebuild rendert Markdown ausschließlich die Leseansicht.

`trainingPlans` enthält Saisonprofil und Zyklen. Die Normalwoche der Jahresgruppe enthält Slots, `schedule.ts` erzeugt daraus geschützte Einzeltermine mit `sourceSlot`. `trainingSessions.plan` bleibt der manuell editierbare Text. Ein Bibliotheksimport darf weder Termine anlegen noch Plantext ändern.

## Reihenfolge und Abnahme

1. **Grundlagen und nutzbarer Import.** Ein versionierter Vertrag für Serienvarianten, Strukturen, Historie und Ausgangspräferenzen. Persönliche Bibliothek je Trainer und Jahresgruppe. Slotbedingungen in den Termin kopieren. Im Editor eine passende, explizit erlaubte Variante von Hand einfügen. Fehlende Voraussetzungen anzeigen. Wiederholungen, Teilimporte, manuelle Korrekturen, Rechte und Konflikte testen. Diese Stufe ist Gegenstand der ersten Implementierung gemäß Abschnitt 22.
2. **Einzelne Einheit.** Kontext aus Gruppe, Saison, Meso, Woche, Slot und Termin auflösen. Strukturen mit begrenzter Suche besetzen. Harte Filter vor Bewertung. Fehlende Kriterien aus der Gewichtssumme entfernen. Stabile IDs brechen Gleichstände. Unabhängige Schlussprüfung auf Meter, Zonen, Zeit, Reihenfolge und Material. Regression für das 1.900-m-Beispiel und unlösbare Ziele. Nur nach Bestätigung speichern.
3. **Historische Vergleiche.** Ähnlichkeit über strukturierte Merkmale mit ausgewiesener Datenabdeckung berechnen. Vergleichbare Einheiten und Unterschiede zeigen. Herkunft und Sicherheit erhalten. Keine Wirksamkeit aus Häufigkeiten ableiten.
4. **Personalisierung.** Strukturierte Entwürfe samt angebotenen Alternativen und Regelversion separat vom Plantext festhalten. Pro Entscheidung Änderungen an Distanz, Anzahl, Pause und Zone zusammenfassen. Explizite Wahl, unveränderte Annahme, Ablehnung, Organisation und Durchführung trennen. Keine Beobachtung durch bloße Generierung. Zeitgewichtung, Mindeststichprobe, Konfidenz, Bestätigen, Ändern, Zurückstellen, Ablehnen und Zurücksetzen testen. Explizite lokale Vorgaben haben Vorrang. Keine Rückinterpretation von Markdown.
5. **Wochenverteilung.** Ziele nach geeigneten Slots verteilen. Materialwechsel, Erholung, Wiederholung und Progression über benachbarte Wochen vergleichen. Abgeschlossene und manuelle Inhalte schützen. Annahme, Korrekturaufwand und Konfliktrate getrennt messen. Kein KI-Dienst im regulären Betrieb.

## Fachlich offen

Vor Stufe 2 sind Geschwindigkeiten je Gruppe und Zone, Pausen nach der letzten Wiederholung, Wechselzeiten, Mindestvoraussetzungen für Rettungsgeräte, Tapering und Belastungsgrenzen fachlich zu bestätigen. Unbekannte Zeiten bleiben unbekannt. Die Gewichte aus Abschnitt 9 sind Startannahmen. Vor Stufe 4 sind Mindestfallzahl, Halbwertszeit und Sperrfrist abgelehnter Präferenzen festzulegen.

[Importanleitung, Datenvertrag und Prompt](training-import/README.md)
