# Trainingsdaten importieren

Unter **Trainingsarchiv → JSONL importieren** eine UTF-8-Datei mit einer strukturierten Einheit pro Zeile auswählen. [Format v2](../../apps/rebuild/src/features/training/archive/contract.ts) und [Ablauf](../TRAININGSPLANUNG_SLICE_3C.md). Das Archiv ist persönlich und gruppenübergreifend.

## Bisheriger Bibliotheksimport v2

Historische Anleitung. Diese Oberfläche ist seit Slice 3 ausgeblendet.

Die Bibliothek gehört jeweils einem Trainer und einer Jahresgruppe. Beim Löschen der Gruppe werden alle zugehörigen Bibliotheken entfernt. Vorher bei Bedarf JSON exportieren.

1. Unter **Training → Normalwoche → … → Meine Bibliothek** die [Beispielbibliothek](../../apps/rebuild/src/features/training/library/basis.json) wählen. Die Vorschau prüfen und importieren.
2. Über **JSON laden** die [Ergänzung](ergaenzung.json) einlesen. Sie verweist auf die Basis und ergänzt eine historische Einheit und eine Präferenz für volle Bahnen. Beide Dateien sind synthetisch.
3. Unter **Verfügbare Ressourcen** das Material auswählen. Persönliche Wünsche stehen am Zeitfenster unter **Meine Präferenzen**, konkrete Ziele am Wassertermin unter **Trainingsvorgaben**. Die Übernahme der Normalwoche kopiert diese Angaben auf neue Termine.
4. Im Planeditor **Bausteine** öffnen. Die Auswahl fügt die Serie am Cursor ein. Erst das Speichern des Plans ändert den Termin. Spätere Änderungen der Bibliothek lassen den Plantext unberührt.

Fehlendes Material oder eine unbekannte, aber erforderliche Bahnlänge oder Belegung sperrt eine Serie. Ziele, Inhalte, Methoden und bevorzugtes Material beeinflussen die Reihenfolge. Auch weniger gewünschte Serien bleiben auswählbar, wenn alle Voraussetzungen erfüllt sind. Die Zeit bezieht sich auf eine Serie einschließlich Aufbau und ohne Schlusspause. Bei unbekannter Dauer prüft die Auswahl nur die bekannte Untergrenze. Gesamtzeit und Belastung des Plans prüft der Trainer.

## Externe Aufbereitung

Anonymisierte Dokumente mit dem [Prompt](PROMPT.md), dem [JSON-Schema](schema.v2.json) und optional einem bestehenden Export aufbereiten. Die App erhält ausschließlich das Ergebnis als UTF-8-JSON. Rohdokumente und personenbezogene Angaben gehören auch nicht in Quellenverweise.

- Version 2 erlaubt bis zu 300 Einträge und 400 000 Bytes je Datei und gespeicherter Bibliothek. Unbekannte Felder sind unzulässig.
- Jeder Eintrag hat eine dauerhaft eindeutige ID, einen Titel und eine Quelle. Varianten-IDs sind innerhalb eines Bausteins eindeutig. Eine inhaltlich neue Alternative bekommt eine neue ID. Umbenennen in der App markiert den Eintrag als manuell.
- Ein Teilimport darf vorhandene Einträge referenzieren. Fehlende Referenzen oder ungültige Daten verhindern den gesamten Import. Gleiche IDs mit gleichem Inhalt werden übersprungen. Bei Konflikten bleibt die vorhandene Fassung erhalten. Andere neue Einträge können übernommen werden. Abhängige Einträge vor den referenzierten löschen.
- Strukturen und Historie werden für spätere Ausbaustufen gespeichert. Die Verlässlichkeit beschreibt die Sicherheit der Zuordnung, keine sportliche Wirksamkeit.

Das Schema wird in apps/rebuild mit `node --import tsx scripts/training-schema.ts` aus dem gemeinsamen Zod-Vertrag erzeugt. Vorschau und Server prüfen zusätzlich IDs, Verweise, Präferenzwerte sowie widersprüchliche Zeitangaben. Die Tests in tests/trainingLibrary.test.ts vergleichen Schema und Vertrag.

## Kataloge und Bestandsdaten

Für neue Dateien gelten die IDs aus dem [zentralen Katalog](../../apps/rebuild/src/features/training/catalog.ts). Ein Baustein kann gleichzeitig die Ziele `["speed","manikinPickup"]`, den Inhalt `["carry"]`, die Methode `["repetition"]` und die Materialanforderung `["manikin"]` besitzen. Die Belastungszone bleibt an der Variante. Ein leeres Ziel-Array ist zulässig.

[Version 1](schema.v1.json) bleibt als Eingabe lesbar. Die Anwendung ordnet bekannte Bezeichnungen beim Lesen zu und bewahrt ursprüngliche Angaben in `legacy` auf. Unklare Materialanforderungen sperren die Serie. Alte Teilstreckenwünsche haben keine Wirkung. Der Export schreibt Version 2. Individuelle Wünsche der Normalwoche bleiben im persönlichen Profil der Gruppe und sind kein Bestandteil der Bibliotheksdatei.

Eigene Materialien erhalten eine organisationsgebundene ID mit dem Präfix `custom-`. Sie steht in **Organisation → Material** im Bearbeitungsdialog. Der Export behält diese ID beim Umbenennen bei. Für den Import in eine andere Organisation muss das Material dort angelegt und die ID in der Datei zugeordnet werden. Vorschau und Server prüfen unbekannte IDs. Das JSON-Schema prüft das Format.
