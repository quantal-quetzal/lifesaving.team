# Trainingsdaten importieren

Die Bibliothek gehört jeweils einem Trainer und einer Jahresgruppe. Beim Löschen der Gruppe werden alle zugehörigen Bibliotheken entfernt. Vorher bei Bedarf JSON exportieren.

1. Unter **Training → Normalwoche → … → Meine Bibliothek** die [Beispielbibliothek](../../apps/rebuild/src/features/training/library/basis.json) wählen. Die Vorschau prüfen und importieren.
2. Über **JSON laden** die [Ergänzung](ergaenzung.json) einlesen. Sie verweist auf die Basis und ergänzt eine historische Einheit und eine Präferenz für volle Bahnen. Beide Dateien sind synthetisch.
3. Am Zeitfenster oder Wassertermin **Bedingungen und Ziele** öffnen. Material mit Kommas trennen. Die Übernahme der Normalwoche kopiert diese Angaben auf neue Termine.
4. Im Planeditor **Bausteine** öffnen. Die Auswahl fügt die Serie am Cursor ein. Erst das Speichern des Plans ändert den Termin. Spätere Änderungen der Bibliothek lassen den Plantext unberührt.

Fehlendes Material oder eine unbekannte, aber erforderliche Bahnlänge oder Belegung sperrt eine Serie. Materialnamen müssen bis auf Großschreibung und äußere Leerzeichen übereinstimmen. Ziel, Methode und Teilstrecke beeinflussen die Reihenfolge. Eine Teilstrecke im Termin hat Vorrang vor importierten Vorlieben. Die Zeit bezieht sich auf eine Serie einschließlich Aufbau und ohne Schlusspause. Bei unbekannter Dauer prüft die Auswahl nur die bekannte Untergrenze. Gesamtzeit und Belastung des Plans prüft der Trainer.

## Externe Aufbereitung

Anonymisierte Dokumente mit dem [Prompt](PROMPT.md), dem [JSON-Schema](schema.v1.json) und optional einem bestehenden Export aufbereiten. Die App erhält ausschließlich das Ergebnis als UTF-8-JSON. Rohdokumente und personenbezogene Angaben gehören auch nicht in Quellenverweise.

- Version 1 erlaubt bis zu 300 Einträge und 400 000 Bytes je Datei und gespeicherter Bibliothek. Unbekannte Felder sind unzulässig.
- Jeder Eintrag hat eine dauerhaft eindeutige ID, einen Titel und eine Quelle. Varianten-IDs sind innerhalb eines Bausteins eindeutig. Eine inhaltlich neue Alternative bekommt eine neue ID. Umbenennen in der App markiert den Eintrag als manuell.
- Ein Teilimport darf vorhandene Einträge referenzieren. Fehlende Referenzen oder ungültige Daten verhindern den gesamten Import. Gleiche IDs mit gleichem Inhalt werden übersprungen. Bei Konflikten bleibt die vorhandene Fassung erhalten. Andere neue Einträge können übernommen werden. Abhängige Einträge vor den referenzierten löschen.
- Strukturen und Historie werden für spätere Ausbaustufen gespeichert. Die Verlässlichkeit beschreibt die Sicherheit der Zuordnung, keine sportliche Wirksamkeit.

Das Schema wird in apps/rebuild mit `node --import tsx scripts/training-schema.ts` aus dem gemeinsamen Zod-Vertrag erzeugt. Vorschau und Server prüfen zusätzlich IDs, Verweise, Präferenzwerte sowie widersprüchliche Zeitangaben. Die Tests in tests/trainingLibrary.test.ts vergleichen Schema und Vertrag.
