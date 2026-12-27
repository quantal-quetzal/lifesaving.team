# Slice 3c · Persönliches Trainingsarchiv

Stand 27.12.2026 · Geplant · [Vorschläge und Feedback](TRAININGSPLANUNG_VORSCHLAEGE_PLAN.md) · [Importvertrag](training-import/session-archive.v1.schema.json)

**Ziel** Eine Trainerin oder ein Trainer importiert eine gemischte Sammlung einmal und kann sie in allen eigenen Trainingsgruppen für Vorschläge nutzen. Der Import erzeugt weder Termine noch fiktive Durchführungen. Der Editor bleibt bei **Schreiben**, **Vorschlag**, **Neuer Vorschlag** und **Übernehmen**. Erst Speichern verändert den Termin.

## Ausgangsdaten und Messlatte

Die lokale Datei `historical_sessions.jsonl` im Projektstamm ist bytegleich mit `~/Downloads/trainingspläne/sessions.jsonl`. Für den Probelauf genau eine Kopie verwenden. Private Originale und Auswertungen außerhalb von Git, Browser-Bundle und Test-Fixtures halten. Den Import erst nach ausdrücklicher Auswahl der Datei starten.

| Quelle | Einheiten | Mit Datum | Mit Zeitfenster |
|---|---:|---:|---:|
| 2014_2015.pdf | 67 | 66 | 0 |
| 2017.pdf | 30 | 30 | 0 |
| wochenplan.pdf | 128 | 83 | 124 |
| Gesamt | 225 | 179 | 124 |

225 eindeutige IDs, 213 verschiedene Workout-Texte. Alle Einträge enthalten Originaltext, Quelle und Seite. 220 enthalten eine Dauer, 186 Altersangaben. Kein Datensatz liefert strukturierte Serien (`sets`) oder Ziele (`focus`). Die 124 Zeitfenster enthalten Wochentag und Block, keine explizite Wiederholungsregel. Ein Datum und ein Zeitfenster können gemeinsam vorkommen.

**Befund mit dem Interpreter aus Slice 3b** Alle 225 Datensätze sind formal gültig. 187 erfordern Prüfung. Die folgenden Kategorien schließen einander aus.

| Ergebnis | Einheiten | Erkannte Serien | Verwendung vor Prüfung |
|---|---:|---:|---|
| Keine erkannte Distanz | 104 | 0 | Nur archivieren |
| Distanz und offene Lesarten | 81 | 425 | Teilvorschau, keine Gesamtwerte für Vorschläge |
| Distanz und nur manuelle Prüfhinweise | 2 | 15 | Hinweise klären |
| Distanz ohne offene Hinweise | 38 | 305 | Kandidaten für die fachliche Prüfung |

Sieben Datensätze enthalten bereits `review`. Fünf davon fallen auch in andere Prüfgründe. Die 38 Kandidaten sind keine Garantie für vollständig erkannte Trainingsaufgaben. Gültiges JSON, eine plausible Gesamtdistanz und eine wiederverwendbare Übung sind drei getrennte Prüfschritte.

Lokale Kontrolle aus dem Projektstamm mit dem eingefrorenen Validator des Parsers

```sh
node ~/Downloads/trainingspläne/validate_sessions.cjs historical_sessions.jsonl
```

Der Ausgangsstand liefert Exitcode 2 für Prüfbedarf. Exitcode 1 bezeichnet ungültige Daten oder doppelte IDs. Nach Änderungen zusätzlich mit dem **aktuellen** App-Interpreter messen. Der gebündelte Validator aktualisiert sich nicht mit dem Rebuild.

## Umsetzung in Reihenfolge

### 1 · Vertrag und Probelauf ohne Schreibzugriff

- [ ] JSONL als UTF-8 zeilenweise lesen. Den [Schema-Snapshot](training-import/session-archive.v1.schema.json) mit Zod 4 und den [App-Katalogen](../apps/rebuild/src/features/training/catalog.ts) abbilden. Für neue Parser-Exporte das Schema daraus generieren. Das bestehende [Bibliotheksformat v2](training-import/README.md) bleibt separat.
- [ ] Pflichtfelder auf `version: 1`, stabile `id` und nicht leeres `workout` begrenzen. Unbekannte Dauer, Datum, Ausstattung und Ziele offen lassen. ISO-Wochentag 1–7, Blocknummer ab 1. Keine Termine aus `slot` ableiten.
- [ ] Zusätzlich zu JSON Schema Altersgrenzen, Datum gegen Wochentag, eindeutige und gültige Zeilenverweise in `sets` sowie doppelte IDs prüfen. Zeilennummern im Workout beginnen bei 1 einschließlich Überschriften und Leerzeilen. Fehler mit JSONL-Zeile und Feld melden.
- [ ] Einen reproduzierbaren lokalen Prüfbericht je Quelle erstellen. Ungültige Zeilen, Prüfgründe, erkannte Serien und verwendbare Einheiten getrennt zählen. Im ersten Durchlauf die obige Verteilung reproduzieren. Synthetische Regressionstests aus den Fehlerklassen ableiten.

### 2 · Gemeinsame Interpretation verbessern

- [ ] [checkTrainingText](../src/client/coach/markdown.ts) für Import, Editor und Vorschau wiederverwenden. Zuerst Fälle mit vorangestellten Intensitäten wie `locker 3 x 100m`, verrutschten PDF-Spalten und umgebrochenen Aufgaben untersuchen. Zahlen aus Pausen, Uhrzeiten und Summenspalten dürfen keine zusätzliche Strecke erzeugen.
- [ ] Stichproben je Quelle und Fehlerklasse gegen die PDF-Seite prüfen. Vorher und nachher erkannte Gesamtdistanz, Wiederholungen, Teilstrecke, Zone, Pause und Abgang vergleichen. Falsch positive Erkennungen gesondert dokumentieren. Unklare Lesarten offen lassen.
- [ ] Optionale Serienangaben mit der Interpretation abgleichen. Abweichungen zur Prüfung vorlegen. Ein unbekanntes Gerät, ein nicht interpretierter Aufgabenrest oder eine fehlende Materialangabe darf keine Freigabe als materialfreie Serie erzeugen.
- [ ] Original, bearbeitete Fassung, bestätigte Lesarten und versionierte Ableitungen getrennt speichern. Neuinterpretation muss ohne erneuten PDF-Import möglich sein und bestätigte Korrekturen schützen.

### 3 · Privates Archiv und sichere Übernahme

- [ ] Eigentümer serverseitig aus dem angemeldeten Konto bestimmen. Autor im Dokument, Gruppenleitung und Vertretung verleihen keinen Archivzugriff. Auch Organisationsadmins sehen keine fremden Archive. Gruppenlöschung oder Trainerarchivierung dürfen den Bestand nicht löschen.
- [ ] Je Konto und externer ID einen Eintrag speichern. Gleiche ID und identischer Inhalt werden übersprungen. Geänderter Inhalt derselben ID erfordert eine explizite Entscheidung mit Revisionsprüfung. Verschiedene IDs mit gleichem Text behalten ihre Quellen. Identische Beispiele in der Rangfolge nicht mehrfach gewichten.
- [ ] Vorschau vor dem Schreiben. Formal ungültige Zeilen sperren den Import bis zur Korrektur. Fachlich offene Einheiten dürfen ins Archiv, bleiben für Vorschläge gesperrt. Serverseitig erneut validieren. Begrenzte Pakete mit Import-ID, Fortschritt, Wiederaufnahme und sicherem Abbruch vorsehen. Teilimporte erst nach Abschluss für Vorschläge freischalten.
- [ ] Unter **Mein Profil → Trainingsarchiv** Import, Suche, Lesen, Korrigieren, Ausschließen, Export und Löschen anbieten. Standardansicht mit **Alle** und **Zu prüfen**. Bestehende Trainingsvorschau und Dialoge nutzen. Bei Löschen eines Imports nur dessen neue Einträge betreffen, nachträglich bearbeitete Einträge schützen. Gespeicherte Trainingspläne bleiben unverändert.

### 4 · Vorschläge aus eigenen Einheiten

- [ ] In [history.ts](../apps/rebuild/src/features/training/library/history.ts) das persönliche Archiv ergänzen. Die bisherige Gruppenhistorie bleibt separat. Datierte Beispiele müssen vor dem bestehenden Stichtag liegen. Undatierte Beispiele dürfen als Muster dienen, ohne Aktualitätsbonus oder erfundene Saisonphase. Fehlende Dauer schließt Zeitvergleiche aus.
- [ ] Aus sicheren Serien wiederverwendbare Aufgaben, Varianten und Abschnittsfolgen ableiten. Zuerst mindestens eine reale Serienfolge aus dem Archiv bis zur Vorschau nachweisen. Ziel, Inhalt und Methode nur aus eindeutigen Zuordnungen übernehmen. Keine Namen, privaten Notizen oder unkontrollierten Freitexte in Entwürfe kopieren.
- [ ] Aktuelle Terminbedingungen, verfügbare Ausrüstung, Bahnlänge, Belegung und Zeitgrenzen mit den bestehenden Filtern prüfen. Historisch benutztes Material ist keine aktuelle Bestandszusage. Herkunft und Rechenweg bleiben im normalen Editor verborgen.
- [ ] In [Proposal.tsx](../apps/rebuild/src/features/training/library/Proposal.tsx) den automatischen Rückgriff auf `basis.json` entfernen. Bestehende persönliche v2-Inhalte und Zeitfensterpräferenzen erhalten. Ohne geeignete Quelle bleibt freies Schreiben möglich. Keine künstlichen Vorschläge und keine Bausteinauswahl.
- [ ] Nur bei angefordertem Vorschlag begrenzte, passende Ableitungen laden. Das vollständige Archiv bleibt aus Wochenansicht und Editorinitialisierung heraus. Gleiche Eingaben ergeben unabhängig von Dateireihenfolge dieselbe Auswahl.

## Abnahme vor Slice 4

- [ ] Probelauf mit allen 225 Einträgen. Zweiter Import erzeugt null zusätzliche Einträge. Keine neuen Gruppen, Termine oder Wochenmarker. Prüfquote und Stichproben nach den Parseränderungen dokumentieren.
- [ ] Mit zwei Konten, zwei Organisationen und einer Vertretung die Sichtbarkeit testen. Fremdzugriff, abgebrochene Übernahme, paralleler Import, Konflikte, Export und Löschen einschließlich letzter Einheit prüfen.
- [ ] Vorschlag mit und ohne nutzbare Historie, unbekanntem Material, undatiertem Zeitfenster und nach Löschung prüfen. Entwurf, Abbrechen und Neuladen dürfen Originale und geplante Einheiten nicht verändern.
- [ ] [Verbindliche Quality Gates](TRAININGSPLANUNG_SLICES.md#verbindliche-quality-gates-pro-slice) einschließlich Tastatur, 375/768/1440 px, Logik-, Browser- und Convex-Tests erfüllen. Aktives Deployment vorab prüfen. Echte Archivdaten werden bei Tests nicht automatisch hochgeladen.

**Danach folgt Slice 4.** Erst dort fließen tatsächliche Entscheidungen über Vorschläge in persönliche Präferenzen ein. Der Import allein belegt weder Durchführung noch Zustimmung.
