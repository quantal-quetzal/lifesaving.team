# Slice 3c · Persönliches Trainingsarchiv

> Historischer Stand. Seit [TP-STREAMLINE-01](TP-STREAMLINE-01.md) sind Vorschläge und Archivimport außer Betrieb. Die früheren Quellpfade beziehen sich auf den Stand vor der Umstellung.

Stand 27.12.2026 · Consumer und Proposer umgesetzt · [Vorschläge und Feedback](TRAININGSPLANUNG_VORSCHLAEGE_PLAN.md) · [Importvertrag](../apps/rebuild/src/features/training/archive/contract.ts)

**Ziel** Eine Trainerin oder ein Trainer importiert eine gemischte Sammlung einmal und kann sie in allen eigenen Trainingsgruppen für Vorschläge nutzen. Der Import erzeugt weder Termine noch fiktive Durchführungen. Der Editor bleibt bei **Schreiben**, **Vorschlag**, **Neuer Vorschlag** und **Übernehmen**. Erst Speichern verändert den Termin.

## Consumer · umgesetzt

**Seitenleiste → Trainingsarchiv → JSONL importieren** öffnet die Dateiauswahl. Die lokale Vorschau zeigt neue, unveränderte und geänderte Einträge. Gleiche IDs mit geändertem Inhalt werden nur nach ausdrücklicher Auswahl ersetzt. Die Bestätigung gilt für die gesamte Datei, auch bei aktiver Suche. Änderungen sind per erneutem Import möglich. Suche, Einzelansicht, JSONL-Export und bestätigtes Löschen stehen direkt im Archiv zur Verfügung.

- Der Provider liefert eine vollständige Wassereinheit pro Zeile mit stabiler ID, Abschnitten, geordneten Serien und Materialangabe. Herkunft ist optional. Manuell erstellte Beispiele sind zulässig. Keine Abhängigkeit von Kalender, PDFs oder Textinterpreter.
- [Zod-Vertrag v2](../apps/rebuild/src/features/training/archive/contract.ts) mit gemeinsamen Katalogen. Einträge im alten [Textformat v1](training-import/session-archive.v1.schema.json) müssen beim Provider konvertiert werden. Das bisherige Bibliotheksformat mit Einträgen und Varianten bleibt separat.
- [Convex](../apps/rebuild/convex/library.ts) ermittelt das Konto aus der Sitzung. Die Kartei ist organisationsbezogen, das Archiv kontoweit privat. Eine Vertretung oder Adminrolle gibt keinen Zugriff. Die ID ist nur innerhalb des eigenen Archivs eindeutig. Pro Eintrag ein Dokument, pro Konto ein Revisionszähler. Die Mutation prüft Datei und Revision erneut und speichert atomar.
- Die erste Fassung lädt das Archiv beim Öffnen und begrenzt es auf 2.000 Einheiten und 4 MiB, je Zeile 128 KiB. Für größere Datenmengen später paginieren und Paketimport prüfen. Rohdaten nicht in Git einchecken.

**Nachweis** In isoliertem Convex mit simulierter Sitzung wurden alle 147 Einheiten aus sessions.v2.jsonl übernommen. Wiederholung ergab null neue Einträge. Tests prüfen getrennte Konten, fehlende Anmeldung, ungültige Zeilen, Abbruch, Konflikte, Export und Löschen. Browser-Fixtures mit synthetischen Daten bei 375, 768 und 1440 Pixeln. Kein Import in Nutzerkonten und kein Browserlauf mit echter Anmeldung.

## Vorschläge aus eigenen Einheiten

**Vorschlag** öffnet eine geprüfte Vorschau. **Neuer Vorschlag** erscheint nur bei einer weiteren passenden Variante. **Zurück** erhält den Entwurf. **Übernehmen** ändert den Editorinhalt bis zum expliziten Speichern. Ohne passende Daten bleibt freies Schreiben möglich. Die Demo-Bibliothek dient nur noch Tests.

- Erst auf Anfrage liest Convex das private Archiv des angemeldeten Kontos. [archiveSource.ts](../apps/rebuild/src/features/training/library/archiveSource.ts) liefert bis zu 48 unterschiedliche Folgen mit zusammen höchstens 480 Aufgaben. Quellen, Originaltexte und private Notizen bleiben draußen. Aufgaben und Abschnittstitel müssen beim Import für eine Veröffentlichung geeignet sein. Es gibt keine automatische Erkennung von Personennamen im Aufgabentext.
- Datierte Vorlagen müssen vor heute und vor dem Termin liegen. Undatierte Muster erhalten keine fiktive Saisonphase. Die Vorauswahl vergleicht bekannte Dauer, Becken, Bahnen, Belegung, Ziele und Jahrgangsalter von bis zu 100 Gruppenmitgliedern. Eine längere bekannte Dauer schließt die Vorlage aus. Fehlende Schwimmzeiten erlauben nur die Prüfung einer Zeituntergrenze.
- Ganze Folgen behalten Runden und Reihenfolge. Ungeeignete Aufgaben können durch eine geprüfte Aufgabe einer anderen Vorlage mit gleichem Abschnitt, expliziten Ziel- oder Inhaltsmerkmalen, gleichen Tags, Wiederholungen, Strecke, Zone und Zeitvorgaben ersetzt werden. Unbekanntes Material gilt nie als verfügbar.
- Die acht ersten passenden Originalmuster liefern Vergleichswerte für Umfang, Serien, Pausen, Abgänge und Zonen. Bis zu acht Gruppen- und persönliche Bibliotheksbeispiele werden getrennt ausgewählt. Die bestehende Bewertung berücksichtigt diese Ähnlichkeiten. Sobald Archivfolgen vorliegen, zählt die Kontextpassung für alle Quellen zu 30 Prozent. Für persönliche Bibliothekseinträge ohne Kontext gilt der neutrale Wert 0,5. Ersatz erhält einen Abschlag von 0,1 auf die Passung. Die Aufgabenfolge der letzten Gruppeneinheit erhält 0,2 Punkte Abzug. Diese Werte steuern die Sortierung und verändern keine Belastung.
- Die Abschlussprüfung verwendet weiterhin den Trainingsplaninterpreter und die Termin- und Zyklusgrenzen. Gruppenfreitext liefert Vergleichswerte. Er wird nie direkt als Anweisung übernommen.

## Bereinigung und Auswahl weiterer Vorschläge

Die interne Migration `library:purgeStarter` entfernt Einträge mit der reservierten Quellenangabe `Rebuild · Beispiel 1`. Sie prüft Verweise der verbleibenden Bibliothek, erhöht die Revision nur bei Änderungen und lässt Termine, Zeitfensterpräferenzen und JSONL-Archiv unberührt. Die App filtert die Quelle bei jedem Lesen und weist entsprechende Bibliotheksimporte zurück. Eine Wiederherstellung alter Daten darf die Beispiele so nicht erneut in Vorschläge bringen.

**Neuer Vorschlag** überspringt bereits angezeigte Aufgabenfolgen und den aktuellen Entwurf im generierten Format. Überschriften, Wiederholungszahlen, Strecken, Zonen, Pausen und Abgänge allein ergeben keine neue Aufgabenfolge. Der größte gemeinsame Anteil der Aufgaben mit einem bereits gezeigten Plan (Jaccard-Ähnlichkeit) reduziert die Bewertung um bis zu 0,15 Punkte. Die Reihenfolge bleibt deterministisch.

Nach der Bereinigung im lokalen und im Entwicklungs-Backend waren in der Entwicklungsdatenbank alle 147 Archivpläne erhalten. Beim erneuten Durchlauf des 60-Minuten-Termins vom 1. Januar lieferte die lokale Vorschlagslogik mit diesen Daten zwölf unterschiedliche Aufgabenfolgen aus dem Archiv. Vorher standen 18 Demo-Varianten vor dem ersten echten Vorschlag. Die Prüfung verwendet die Daten der Entwicklungsinstanz ohne angemeldeten Browser.

## Abnahme und offene Prüfungen

Alle 147 Einheiten isoliert eingelesen. Für 45, 60 und 90 Minuten bei 25 m ohne zugesichertes Material ergaben sich 19, 26 und 26 Kandidaten vor der Abschlussprüfung. Je fünf unterschiedliche Vorschläge erfolgreich geprüft. Kein Upload der Testdaten. Die sportfachliche Eignung bleibt Trainerentscheidung.

26 Logik-Testdateien, 30 Browserfälle mit Fixtures, Sichtprüfung bei 375, 768 und 1440 Pixeln, lokaler Convex-Push und Logprüfung. Tests decken unter anderem Kontoisolation bei Adminzugriff, Löschung, Austausch, Zeitgrenzen, Wiederholungen und Abbruch ab. Noch offen bleibt ein echter Anmeldetest mit Vertretung über zwei Organisationen. [Quality Gates](TRAININGSPLANUNG_SLICES.md#verbindliche-quality-gates-pro-slice).

**Danach folgt Slice 4.** Erst dort fließen tatsächliche Entscheidungen über Vorschläge in persönliche Präferenzen ein. Der Import allein belegt weder Durchführung noch Zustimmung.
