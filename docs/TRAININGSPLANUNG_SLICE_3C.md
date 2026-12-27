# Slice 3c · Persönliches Trainingsarchiv

Stand 27.12.2026 · Consumer umgesetzt · [Vorschläge und Feedback](TRAININGSPLANUNG_VORSCHLAEGE_PLAN.md) · [Importvertrag](../apps/rebuild/src/features/training/archive/contract.ts)

**Ziel** Eine Trainerin oder ein Trainer importiert eine gemischte Sammlung einmal und kann sie in allen eigenen Trainingsgruppen für Vorschläge nutzen. Der Import erzeugt weder Termine noch fiktive Durchführungen. Der Editor bleibt bei **Schreiben**, **Vorschlag**, **Neuer Vorschlag** und **Übernehmen**. Erst Speichern verändert den Termin.

## Consumer · umgesetzt

**Seitenleiste → Trainingsarchiv → JSONL importieren** öffnet die Dateiauswahl. Die lokale Vorschau zeigt neue, unveränderte und geänderte Einträge. Gleiche IDs mit geändertem Inhalt werden nur nach ausdrücklicher Auswahl ersetzt. Die Bestätigung gilt für die gesamte Datei, auch bei aktiver Suche. Änderungen sind per erneutem Import möglich. Suche, Einzelansicht, JSONL-Export und bestätigtes Löschen stehen direkt im Archiv zur Verfügung.

- Der Provider liefert eine vollständige Wassereinheit pro Zeile mit stabiler ID, Abschnitten, geordneten Serien und Materialangabe. Herkunft ist optional. Manuell erstellte Beispiele sind zulässig. Keine Abhängigkeit von Kalender, PDFs oder Textinterpreter.
- [Zod-Vertrag v2](../apps/rebuild/src/features/training/archive/contract.ts) mit gemeinsamen Katalogen. Einträge im alten [Textformat v1](training-import/session-archive.v1.schema.json) müssen beim Provider konvertiert werden. Das bisherige Bibliotheksformat mit Einträgen und Varianten bleibt separat.
- [Convex](../apps/rebuild/convex/library.ts) ermittelt das Konto aus der Sitzung. Die Kartei ist organisationsbezogen, das Archiv kontoweit privat. Eine Vertretung oder Adminrolle gibt keinen Zugriff. Die ID ist nur innerhalb des eigenen Archivs eindeutig. Pro Eintrag ein Dokument, pro Konto ein Revisionszähler. Die Mutation prüft Datei und Revision erneut und speichert atomar.
- Die erste Fassung lädt das Archiv beim Öffnen und begrenzt es auf 2.000 Einheiten und 4 MiB, je Zeile 128 KiB. Für größere Datenmengen später paginieren und Paketimport prüfen. Rohdaten nicht in Git einchecken.

**Nachweis** In isoliertem Convex mit simulierter Sitzung wurden alle 147 Einheiten aus sessions.v2.jsonl übernommen. Wiederholung ergab null neue Einträge. Tests prüfen getrennte Konten, fehlende Anmeldung, ungültige Zeilen, Abbruch, Konflikte, Export und Löschen. Browser-Fixtures mit synthetischen Daten bei 375, 768 und 1440 Pixeln. Kein Import in Nutzerkonten und kein Browserlauf mit echter Anmeldung.

## Nächster Schritt · Proposer

### Vorschläge aus eigenen Einheiten

- [ ] In [history.ts](../apps/rebuild/src/features/training/library/history.ts) das persönliche Archiv ergänzen. Die bisherige Gruppenhistorie bleibt separat. Datierte Beispiele müssen vor dem bestehenden Stichtag liegen. Undatierte Beispiele dürfen als Muster dienen, ohne Aktualitätsbonus oder erfundene Saisonphase. Fehlende Dauer schließt Zeitvergleiche aus.
- [ ] Aus sicheren Serien wiederverwendbare Aufgaben, Varianten und Abschnittsfolgen ableiten. Zuerst mindestens eine reale Serienfolge aus dem Archiv bis zur Vorschau nachweisen. Ziel, Inhalt und Methode nur aus eindeutigen Zuordnungen übernehmen. Keine Namen, privaten Notizen oder unkontrollierten Freitexte in Entwürfe kopieren.
- [ ] Aktuelle Terminbedingungen, verfügbare Ausrüstung, Bahnlänge, Belegung und Zeitgrenzen mit den bestehenden Filtern prüfen. Historisch benutztes Material ist keine aktuelle Bestandszusage. Herkunft und Rechenweg bleiben im normalen Editor verborgen.
- [ ] In [Proposal.tsx](../apps/rebuild/src/features/training/library/Proposal.tsx) den automatischen Rückgriff auf `basis.json` entfernen. Bestehende persönliche v2-Inhalte und Zeitfensterpräferenzen erhalten. Ohne geeignete Quelle bleibt freies Schreiben möglich. Keine künstlichen Vorschläge und keine Bausteinauswahl.
- [ ] Nur bei angefordertem Vorschlag begrenzte, passende Ableitungen laden. Das vollständige Archiv bleibt aus Wochenansicht und Editorinitialisierung heraus. Gleiche Eingaben ergeben unabhängig von Dateireihenfolge dieselbe Auswahl.

## Abnahme vor Slice 4

- [ ] Mit den 147 strukturierten Einheiten die Vorschlagsqualität prüfen. Wiederholte Abschnittsfolgen getrennt von tatsächlichen Nutzungsentscheidungen bewerten.
- [ ] Mit zwei Konten, zwei Organisationen und einer Vertretung die Sichtbarkeit testen. Fremdzugriff, abgebrochene Übernahme, paralleler Import, Konflikte, Export und Löschen einschließlich letzter Einheit prüfen.
- [ ] Vorschlag mit und ohne nutzbare Historie, unbekanntem Material, undatiertem Zeitfenster und nach Löschung prüfen. Entwurf, Abbrechen und Neuladen dürfen Originale und geplante Einheiten nicht verändern.
- [ ] [Verbindliche Quality Gates](TRAININGSPLANUNG_SLICES.md#verbindliche-quality-gates-pro-slice) einschließlich Tastatur, 375/768/1440 px, Logik-, Browser- und Convex-Tests erfüllen. Aktives Deployment vorab prüfen. Echte Archivdaten werden bei Tests nicht automatisch hochgeladen.

**Danach folgt Slice 4.** Erst dort fließen tatsächliche Entscheidungen über Vorschläge in persönliche Präferenzen ein. Der Import allein belegt weder Durchführung noch Zustimmung.
