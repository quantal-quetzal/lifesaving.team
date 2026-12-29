# TP-STREAMLINE-01 · Manuelle Trainingsplanung

Stand 29.12.2026 · Umgesetzt. Der bisherige Entwurf für Zielkataloge, Präferenzpflege und KI-Vorbereitung ist zurückgestellt.

## Arbeitsablauf

- In der Organisation werden Trainer und Trainingsstätten gepflegt. Bei der Auswahl des ersten Teammitglieds schlägt die Gruppe diese Person als Leitung vor. Die Auswahl ist änderbar, auch auf „Offen“. Bei einer leeren Gruppe ist die Mitgliederverwaltung direkt zugänglich.
- „Saison anlegen“ fragt nur nach Beginn und Hauptwettkämpfen. Die Periodisierung berechnet Saisonende und Makrozyklen. Erst beim Speichern entstehen Saison und Zyklen in einer Transaktion. Makrozyklen lassen sich nur über die Saisonplanung ändern. „Saison bearbeiten“ bietet weitere Ereignisse, Profil und Kalenderanzeige. Manuelle Mesozyklen und Wochen bleiben geschützt.
- Normalwoche, abweichende Wochen und Termine verwenden dieselbe Maske für Zeitpunkt, Einheit und Ort. Die Leitung wird vorbelegt. Bei Wassertraining kommen Bahnen und Bahnlänge hinzu. Die Länge folgt der Trainingsstätte, sofern kein eigener Wert gesetzt ist.
- Ein optionaler Schwerpunkt mit bis zu 120 Zeichen gilt für jede Trainingsart. Neue Termine übernehmen ihn aus der Vorlage. Bei vorhandenen Terminen lässt er sich einzeln auswählen. Leere Vorlagenwerte löschen keine individuellen Angaben. Vergangene Termine bleiben geschützt.
- Der Schwerpunkt steht in der Wochenliste und im Kopf des Editors. Der Plantext bleibt separat. Vorschau, Interpreter, Pausen, Abgänge, Zonen und Streckenberechnung bleiben erhalten.
- Die Trainingswoche zeigt gespeicherte Pläne direkt am Termin. „Plan bearbeiten“ öffnet den Markdown-Editor. Ab 64 rem steht die laufend aktualisierte Vorschau rechts daneben. Auf schmaleren Bildschirmen wechseln „Vorschau“ und „Schreiben“ die Ansicht.

## Normalwoche · vier häufige Aufgaben

1. **Regelmäßige Zeiten festlegen.** In der Gruppenansicht „Normalwoche“ öffnen. Eine gemeinsame Trainingszeit für mehrere Wochentage in einem Schritt speichern. Jede Zeit erhält eine eigene ID und lässt sich anschließend separat bearbeiten. Konflikte zeigen den betreffenden Tag und die Uhrzeit. Die gesamte Auswahl wird gemeinsam gespeichert.
2. **Die Vorlage ändern.** Das Stiftsymbol öffnet eine einzelne Zeit. Das Menü enthält Kopieren und Löschen. Bereits angelegte Termine bleiben bei Änderungen an der Vorlage unverändert.
3. **Termine anlegen.** Für eine einzelne leere Kalenderwoche gibt es die direkte Übernahme mit Terminvorschau. Für längere Abschnitte unter „Normalwoche“ die Daten von und bis festlegen. Wochen mit bestehenden Terminen oder einer bewussten Leerung bleiben frei von Ergänzungen. Zeiten in der Vergangenheit entfallen. Die Vorschau und die Anlage verwenden dieselbe Logik für Zeiträume mit abweichenden Zeiten oder Ausfall.
4. **Vorhandene Termine aktualisieren.** Unter „Normalwoche“ den Zeitraum und gezielt die geänderten Angaben wählen. Die Vorschau zeigt alte und neue Werte. Plantext und Uhrzeiten bleiben erhalten. Für einzelne Verschiebungen den Termin in der Trainingswoche bearbeiten.

Die Zyklusmenüs enthalten keine Übernahmeaktionen mehr. Die Funktion zum Leeren der gesamten Vorlage entfällt. Eine abweichende Woche im Saisonereignis bleibt auf ihren Zeitraum begrenzt.

## Daten und Grenzen

Die Oberfläche und die zugehörigen Funktionen für Vorschläge, Archivimport, historische Vergleiche, Material, Zielkataloge und persönliche Präferenzen wurden entfernt. Es gibt keine automatische Generierung. Vorhandene Archivdokumente bleiben gespeichert. Die Anwendung bietet dafür derzeit keinen Zugriff.

Das bestehende Textfeld `objective` nimmt den Schwerpunkt auf. Strukturierte Ziele werden nicht automatisch in Text übersetzt. Frühere Felder bleiben im Leseschema für Altbestände zulässig. Neue Termine und Vorlagen übernehmen nur aktive Planungsfelder. Beim Speichern einer Vorlage oder Trainingsstätte können veraltete Felder aus dem bearbeiteten Datensatz entfallen. Kein pauschales Löschen von Bestandsdaten.

## Prüfung

Lint, Build, Convex-Typprüfung und 24 Logik-Testdateien. Browser-Fixtures bei 375, 768 und 1440 Pixeln einschließlich Tastatur, selektiver Übernahme und manueller Planbearbeitung. Lokaler Convex-Push mit Logprüfung. Kein End-to-End-Test mit echter Anmeldung.

Prüfung 29.12.2026 · Saisonanlage und Makros: Lint, Build, Convex-Typprüfung, 24 Logiktestsuiten und 27 Browser-Tests bestanden. Browser-Fixtures bei 375, 768 und 1440 px visuell geprüft. Persistenz mit convex-test, lokaler Convex-Push und Testabfrage erfolgreich. Kein angemeldeter Cloud-Test.
