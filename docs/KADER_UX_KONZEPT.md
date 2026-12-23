# Kader: UX-Konzept für den Rebuild

**Status:** Fachliche Leitlinie bestätigt; der Screenshot vom 23.12.2026 zeigt ein noch offenes UI-Hierarchie- und Statuslesbarkeits-Gate. Siehe [Rebuild-Checkpoint](REBUILD_CHECKPOINT_2026-12-23.md). Kein nächster Produktslice, bis Kaderdetails die Kriterien dort erfüllen.

## Warum dieser Bereich zuerst ein Konzept braucht

Kader waren ein häufig genutzter Kernbereich. Die bisherige Mitgliederverwaltung zeigte alle Athlet:innen in einem langen Dialog und verschob sie per Schalter zwischen „Teilnehmer“ und „Andere Athleten“. In der Kaderansicht kamen Mitgliederverwaltung, Status zu Unterlagen und Unterschriften sowie Auswahl für Druck- und Veröffentlichungsaktionen zusammen. Die Oberfläche hatte damit mehrere unterschiedliche Aufgaben gleichzeitig.

Das Datenmodell erlaubt eine Athlet:in-Kader-Zuordnung über eine Beziehungstabelle. Es erzwingt derzeit nicht, dass eine Athlet:in nur einem Kader pro Jahr angehören darf. Diese Regel muss fachlich bestätigt werden, bevor das Rebuild-Datenmodell sie festlegt.

## Vorschlag

Kader als eigenständige, organisationsgebundene Klammern zur Organisation von Wettkämpfen und Startberechtigungen mit Name und Jahr führen. Eine Athlet:in kann mehreren Kadern angehören, auch im selben Jahr. Mitgliedschaften sind eine eigene, explizite Aufgabe. Dokumentstatus und Sammelaktionen bleiben in der Kaderdetailansicht, damit der bisherige Nutzen erhalten bleibt.

### Kaderliste

- Nach Jahr gruppieren oder sortieren; Name und Jahr sind auf einen Blick sichtbar.
- Ganze Zeile öffnet die Details. Ein Aktionsmenü enthält **Bearbeiten** und **Löschen**.
- Erstellen und Bearbeiten verwenden denselben kleinen Dialog für Name und Jahr.
- Löschen verlangt Bestätigung und zeigt die konkrete Folge für Mitgliedschaften und zugehörige Dokumentpakete.

### Kaderdetails und Mitgliedschaften

- Mitglieder stehen in einer durchsuchbaren Tabelle mit klarer Aktion **Athlet:innen hinzufügen**.
- Der Hinzufügen-Dialog listet nur Athlet:innen der aktiven Organisation, schließt bereits zugeordnete aus und erlaubt Suche plus Mehrfachauswahl. „Hinzufügen“ speichert gesammelt; Abbrechen verwirft die Auswahl.
- Mitglieder entfernen über eine explizite Zeilenaktion oder Mehrfachauswahl mit Aktionsleiste. Die Bestätigung benennt nur die entfernten Mitgliedschaften; Athlet:innen und Dokumente werden nicht gelöscht.
- Die Tabelle kann vorhandene Startberechtigungs-, Gesundheitsdokument- und Unterschriftenstände zeigen. Status erhält zusätzlich verständliche Textlabels und ist nicht nur an Farbe oder Icon erkennbar.

### Sammelaktionen für Dokumente

- Auswahl per Checkbox erscheint nur dort, wo sie echte Aktionen steuert.
- Die Aktionsleiste zeigt die Anzahl und bietet die vorhandenen passenden Vorgänge, insbesondere Startberechtigungen drucken und Signaturpakete erstellen/veröffentlichen.
- Auswahl von Mitgliedschaften und Auswahl für Dokumentaktionen bleiben getrennte Zustände, damit ein Druckvorgang nicht versehentlich den Kader ändert.
- Vorgänge mit irreversiblen oder extern sichtbaren Folgen erhalten eine Zusammenfassung und eine Bestätigung.

## CRUD- und Integritätsumfang

| Objekt | Lesen | Anlegen | Bearbeiten | Löschen/Entfernen |
|---|---|---|---|---|
| Kader | Organisationsliste und Details | Name und Jahr | Name und Jahr | Bestätigtes Verhalten für Beziehungen und Dokumente |
| Mitgliedschaft | In Kaderdetails | Athlet:innen gesammelt hinzufügen | Über Entfernen und erneutes Hinzufügen; keine separate Feldbearbeitung | Einzel- oder Mehrfachentfernung, ohne Athlet:in zu löschen |
| Dokument-/Signaturpaket | Status und passende Details | Aus ausgewählten Mitgliedern erzeugen | Bestehende Status-/Review-Flows, kein stilles Überschreiben des Snapshots | Widerruf bzw. bestehende sichere Lifecycle-Aktion; keine implizite Löschung durch Kaderänderungen |

## Bestätigte Mitgliedschaftsregel

Eine Athlet:in darf mehreren Kadern im selben Jahr angehören. Pro Kader und Athlet:in gibt es höchstens eine Mitgliedschaft. Das entspricht dem Zweck als organisatorische Klammer für Wettkämpfe und Startberechtigungen. Das Rebuild darf beim Hinzufügen zu einem Kader keine Mitgliedschaften in anderen Kadern verändern.

Das Kaderjahr ist ein Organisationsfeld und begründet keine Exklusivität. Jahr und Name bleiben editierbar. Löschen betrifft den Kader und seine Mitgliedschaften; Athlet:innen werden dabei nicht gelöscht. Umgang mit bereits erzeugten Dokumentpaketen wird in deren Lifecycle-Slice explizit geprüft.

## Abnahmekriterien für den ersten Implementierungsslice

- Kaderliste und Detailansicht sind aus der Hauptnavigation erreichbar und funktionieren auf schmalen und großen Bildschirmen.
- Anlegen, Anzeigen, Bearbeiten und Löschen eines Kaders sind als vollständiger Lebenszyklus berücksichtigt.
- Hinzufügen/Entfernen betrifft nur aktive Athlet:innen derselben Organisation und verändert weder Athletenstammdaten noch Dokumente.
- Suche, Mehrfachauswahl, Abbrechen und Speichern sind per Tastatur nutzbar und verständlich beschriftet.
- Auswahlaktionen auf Mitgliedern sind sichtbar und direkt mit realen Dokumentvorgängen verbunden.
- Organisationswechsel, leere Listen, leere Kader, doppelte Auswahl und unbekannte/fremde IDs sind abgedeckt.
- Eine Athlet:in kann gleichzeitig Mitglied in mehreren Kadern desselben Jahres sein; Hinzufügen/Entfernen verändert nur die gewählte Kaderbeziehung.
- Dokument- und Signatur-Snapshots behalten ihre bestehende Sicherheits- und Unveränderlichkeitslogik.
