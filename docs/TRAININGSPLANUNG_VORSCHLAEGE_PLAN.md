# Trainingsvorschläge und Feedback · Umsetzung im Rebuild

> Historischer Stand. Seit [TP-STREAMLINE-01](TP-STREAMLINE-01.md) sind Vorschläge und Archivimport außer Betrieb. Die früheren Quellpfade beziehen sich auf den Stand vor der Umstellung.

## Ausgangslage und Grenze

Der ursprüngliche Editor in `src/client/coach` zerlegt Text mit `markdown.ts`, `series.ts` und `interpretation.ts` in Lesarten, Strecken, Pausen und Abgänge. Der Rebuild nutzt diesen lokalen Interpreter direkt für Vorschau, Lesen und die Gegenprüfung generierter Entwürfe. Der strukturierte Import bleibt getrennt. Aus Freitext werden keine Lernsignale erzeugt.

## Slice 2 · Stand und Wiedereinstieg

### Slice 2b · Umgesetzt

**Trainingsplaneditor.** Die sichtbare Fläche folgt der Bildschirmtastatur über VisualViewport. Beim Verkleinern hält der Editor die aktive Zeile im Blick. Im kompakten Modus bleiben Vorschau und Speichern sichtbar. Die Tests simulieren Öffnen, Schließen und erneutes Öffnen bei 90 Zeilen. Die Prüfung mit echten Android- und iOS-Tastaturen steht aus.

**Saison als PDF.** Der Menüpunkt erzeugt lokal über html2canvas-pro und pdf-lib ein A4-Querformat mit bis zu vier Makros pro Seite. Die gerenderten Seiten sind Bilder. Der native Browserdruck bleibt über die Druckfunktion des Browsers verfügbar. Beide Wege nutzen dieselbe Saisonansicht, denselben Zeitmaßstab und die Fußzeile „lifesaving.team - Felix Gehring, 2027“. Ereignismarker liegen auf einer gemeinsamen Linie, Schulferien etwas tiefer. Bei Kollisionen haben A-Wettkämpfe Vorrang. Die zwei Beschriftungszeilen vergeben Platz zuletzt an Feiertage. Auch bei entfallender Beschriftung bleibt der Marker erhalten.

**Grenzen je Trainingsvorschlag.** In „Zeitraum bearbeiten“ sind maximale Meter und höchste BZ auf jeder Ebene optional. Die engste Grenze der zum Datum gehörenden Saison, des Makros, Mesos und Mikros gilt. Bei BZ-Grenze scheiden Varianten ohne Zone aus. Eine Neuberechnung darf Zyklen mit Grenzen nicht still entfernen. Ein Ausfall oder widersprüchliche Normalwochen sperren den automatischen Entwurf. Qualitative Belastungshinweise bleiben sichtbar. Die Kalenderanzeige von Schulferien und Feiertagen ist davon unabhängig.

### Slice 3 · Historische Vergleiche und vereinfachter Editor

**Bedienung.** Im Wassertraining direkt schreiben oder **Vorschlag** wählen. **Neuer Vorschlag** schließt bereits gezeigte Fassungen und den ursprünglichen Plan aus. **Zurück** erhält den aktuellen Entwurf. **Übernehmen** ersetzt den Editorinhalt, erst **Speichern** ändert den Termin. Bausteinauswahl, Bibliotheksverwaltung, Zeitparameter, Herkunft und Bewertung sind aus der Oberfläche entfernt. Bestehende persönliche Daten bleiben erhalten.

**Historie.** Erst auf Anforderung lädt `schedule.proposalHistory` nach Prüfung der Gruppenmitgliedschaft bis zu 24 ausgefüllte Wasserpläne aus den letzten 60 Gruppenterminen vor dem früheren von heutigem Tag und Zieldatum. Zusätzlich fließen ältere strukturierte Einträge der persönlichen Bibliothek ein. Die Daten gelten als frühere Planung, nicht als Nachweis der Durchführung. Die Vorschau erzeugt kein Lernsignal.

**Vergleich.** [history.ts](../apps/rebuild/src/features/training/library/history.ts) vergleicht Dauer, Kalenderkontext, Etappe, Distanzprofil, Meso, Zeitfenster, Belegung, Material und getrennte Ziel-, Inhalts- und Methoden-IDs. Unbekannte Kriterien fehlen in der Gewichtssumme. Datenabdeckung, Ähnlichkeit und Quellenkonfidenz bestimmen die Auswahl von bis zu acht Beispielen. Unklare Strecken bleiben außen vor. Der Interpreter extrahiert Umfang, Zonen und Serienform. Eindeutige Übereinstimmungen mit dem Standardformat ergänzen Katalog-IDs. Freitext und Notizen werden nicht in neue Vorschläge kopiert.

**Entwurf.** Die Suche verwendet vorhandene Strukturen, ersatzweise referenzierte Serienfolgen älterer strukturierter Importe oder die mitgelieferte Grundstruktur. Sie legt keine Bibliotheksdaten an. Die interne Gewichtung berücksichtigt Ziele (30), Organisation (20), Vorlieben (15) und bei vorhandenen Vergleichsdaten historische Ähnlichkeit (10). Harte Vorgaben gehen vor. Zeitangaben umfassen den angegebenen Aufbau und die letzte Schwimmzeit ohne anschließende Pause. Fehlende Zeiten bleiben offen. Ohne bestätigte Geschwindigkeiten gibt es keine Garantie, dass der gesamte Entwurf in das Zeitfenster passt.

Das gemeinsame Textformat nutzt Markdown-Überschriften und eine Serie je Zeile, etwa `4 × 50 m Kraul, BZ3, P. 15 s` oder `2 × 100 m Rücken, Abgang 120 s`. Für einen künftigen Textimport liefert `checkTrainingText` Serien und offene Fragen. Herkunft, Material und nicht eindeutige Angaben müssen vor einem Import in v2 bestätigt werden.

[Suche](../apps/rebuild/src/features/training/library/proposal.ts) verwendet Terminbedingungen und persönliche Vorgaben. Maximal 256 Zwischenstände pro Schritt, 100 Serien pro Struktur und 50.000 Erweiterungen. Kein Treffer beweist keine Unlösbarkeit. Zeitrechnung ohne abschließende Pause, mit angegebenem Aufbau. Wechselzeiten ohne Zeitannahme bleiben offen. Unbekannte Dauer wird ausgewiesen.

### Slice 3b · Trainer und Verantwortlichkeiten

Unter **Organisation → Trainerteam** verwalten Eigentümer und Admins Personen unabhängig von Kader und Login. Ein Organisationskonto ist optional und innerhalb der Organisation höchstens einmal verknüpfbar, auch im Archiv. Die Verknüpfung erteilt keine Rechte.

Eine Gruppe kann mehrere Verantwortliche und eine Leitung aus diesem Team haben. Bei neuen Zeitfenstern und Einzelterminen ist die Gruppenleitung vorausgewählt. Die Trainingsleitung kann offen bleiben oder eine andere aktive Person der Organisation sein. Normal- und Sonderwochen kopieren die Zuordnung beim Anlegen. Spätere Änderungen an Gruppe, Vorlage oder Bedingungen überschreiben keine Vertretung.

Archivieren entfernt Gruppenzuordnungen und erhält Termine und Vorlagen. Kopien aus einer Vorlage mit archivierter Leitung bleiben unbesetzt. Reaktivieren macht die Person für künftige Kopien wieder verfügbar. Nur archivierte Personen ohne Verweise sind löschbar.

Beim ersten Speichern eines Plans wird das Konto als Autor erfasst. Eine Textänderung aktualisiert die letzte Bearbeitung. Bestehende Pläne ohne bekannte Urheberschaft bleiben ohne Autor. Löschen des Texts entfernt beide Angaben. Die Anzeige verwendet die jeweils aktuelle Kontoverknüpfung. Alle neuen Felder an Bestandsdaten sind optional.

**Prüfung** Die Mutationstests nutzen isolierte Convex-Daten und zwei Konten. Playwright prüft die Kartei, Gruppenauswahl und Wochenübernahme bei 375, 768 und 1440 Pixeln mit simulierter Sitzung. Der Gruppendialog nutzt Fixture-Daten. Ein Durchlauf mit echtem Login und ein Screenreader-Test stehen aus. Deployment ausschließlich lokal.

**[Slice 3c · Persönliches Trainingsarchiv](TRAININGSPLANUNG_SLICE_3C.md)** Import und Vorschläge nutzen das persönliche Archiv. Gruppenhistorie, Terminbedingungen und Zyklusgrenzen ergänzen die Auswahl. Synthetische Ersatzpläne entfallen.

**Slice 4** Personalisierung aus tatsächlichen Entscheidungen. Weiterhin keine Erklärung der Berechnung in der regulären Oberfläche.

`trainingPlans` enthält Saisonprofil und Zyklen. Die Normalwoche der Jahresgruppe enthält Slots, `schedule.ts` erzeugt daraus geschützte Einzeltermine mit `sourceSlot`. `trainingSessions.plan` bleibt der manuell editierbare Text. Ein Bibliotheksimport darf weder Termine anlegen noch Plantext ändern.

## Option für die Weiterentwicklung · KI als Trainingsassistenz

Eine KI könnte auf Wunsch ein kurzes, editierbares Grundgerüst für eine Einheit zusammenstellen. Das ist eine Prüfoption. Für den laufenden Betrieb ist kein KI-Dienst vorgesehen.

**Am Beckenrand muss ein Blick genügen.** Kurze Abschnittstitel, eine Zeile je Serie, Gesamtstrecke am Ende. Pro Serie genügen Wiederholungen, Strecke, konkrete Aufgabe und bei Bedarf Material, Belastung und Pause oder Abgang. Keine Einleitung, Begründung oder ausformulierten Coachingtexte. Die Trainerin oder der Trainer gestaltet die Ausführung und passt die Einheit vor Ort an.

**Verbindliche Grenze für alle Vorschläge**
Rettungssportspezifische Technikhinweise niemals selbst ergänzen. „Puppenübergabe“ benennt die Aufgabe. Wie und wann jemand zugreift oder welche Schleppposition einzunehmen ist, entscheidet das Trainerteam. Eine solche Anweisung darf nur übernommen werden, wenn sie in einem früheren Plan oder im persönlichen Archiv ausdrücklich belegt ist und zur konkreten Übung, Gruppe und Zielsetzung passt. Intern müssen Einheit und genaue Textstelle nachvollziehbar sein. Ein Stichwort wie „Puppe“ oder eine ähnliche Übung reicht als Beleg nicht aus. Im Zweifel entfällt der Hinweis.

**Belastung gezielt steuern**
Die Auswahl berücksichtigt Saisonphase, benachbarte Einheiten, Trainingsziel, Gruppe, Zeit und verfügbare Ressourcen. Belastungsangaben nur aufnehmen, wenn sie das Ziel der Serie unterstützen. Bei kurzen Antritten kann etwa die Begrenzung auf sechs schnelle Armzüge mit anschließendem lockerem Schwimmen den Reiz präzisieren. Keine pauschalen Belastungszonen, sekundengenauen Pausen oder festen Abgänge ohne fachliche Grundlage. Eine Archivzeile wie „6 × 50 m wettkampfspezifisch“ allein liefert noch keine konkrete Aufgabe.

**Beispiel für die gewünschte Kürze** · Auszug, kein vollständiger Plan

```text
## Start und Schnelligkeit
4 × 50 m Startsprung, 6 Armzüge K Sprint, Rest locker K

## Puppenstaffel
4 × 25 m je Person, Puppenübergabe
4 × 25 m je Person, gleiche Aufgabe, schnell
```

**Abnahme** Den Entwurf mit echten Terminen und dem persönlichen Archiv prüfen. Lässt sich jede Serie ohne Rückfrage organisieren? Ist jede Belastungsangabe für das Ziel nützlich? Bleiben unbelegte Technikdetails auch dann aus, wenn das Archiv nur Stichworte enthält? Der vorhandene Interpreter prüft Darstellung und Strecken. Übernahme und Speichern bleiben getrennte Entscheidungen.

## Reihenfolge und Abnahme

1. **Grundlagen und nutzbarer Import.** Ein versionierter Vertrag für Serienvarianten, Strukturen, Historie und Ausgangspräferenzen. Persönliche Bibliothek je Trainer und Jahresgruppe. Slotbedingungen in den Termin kopieren. Im Editor eine passende, explizit erlaubte Variante von Hand einfügen. Fehlende Voraussetzungen anzeigen. Wiederholungen, Teilimporte, manuelle Korrekturen, Rechte und Konflikte testen. Umgesetzt.
   **Zwischenslice Ressourcen und Präferenzen** ist umgesetzt. Die gemeinsame Grundlage ist unten beschrieben.
2. **Einzelne Einheit.** Den aufgelösten Kontext um Gruppe, Saison, Meso, Woche und Belastungsvorgaben ergänzen. Periodisierung vor persönlichen Wünschen berücksichtigen. Materialwechsel und Aufbau erst für eine vollständige Folge bewerten. Strukturen mit begrenzter Suche besetzen. Harte Filter vor Bewertung. Fehlende Kriterien aus der Gewichtssumme entfernen. Stabile IDs brechen Gleichstände. Unabhängige Schlussprüfung auf Meter, Zonen, Zeit, Reihenfolge und Material. Regression für das 1.900-m-Beispiel und unlösbare Ziele. Nur nach Bestätigung speichern.
3. **Historische Vergleiche.** Ähnlichkeit und Datenabdeckung intern auswerten. Herkunft und Sicherheit erhalten. Keine Wirksamkeit aus Häufigkeiten ableiten.
4. **Personalisierung.** Strukturierte Entwürfe samt angebotenen Alternativen und Regelversion separat vom Plantext festhalten. Pro Entscheidung Änderungen an Distanz, Anzahl, Pause und Zone zusammenfassen. Explizite Wahl, unveränderte Annahme, Ablehnung, Organisation und Durchführung trennen. Keine Beobachtung durch bloße Generierung. Zeitgewichtung, Mindeststichprobe, Konfidenz, Bestätigen, Ändern, Zurückstellen, Ablehnen und Zurücksetzen testen. Gelernte Präferenzen getrennt von den expliziten Zeitfensterwünschen führen. Explizite lokale Vorgaben haben Vorrang. Keine Rückinterpretation von Markdown.
5. **Wochenverteilung.** Ziele nach geeigneten Slots verteilen. Materialwechsel, Erholung, Wiederholung und Progression über benachbarte Wochen vergleichen. Abgeschlossene und manuelle Inhalte schützen. Annahme, Korrekturaufwand und Konfliktrate getrennt messen. Kein KI-Dienst im regulären Betrieb.

## Fachlich offen

Für eine automatische Ableitung bleiben Geschwindigkeiten je Gruppe und Zone, Pausen nach der letzten Wiederholung, Wechselzeiten, Mindestvoraussetzungen für Rettungsgeräte, Tapering und Belastungsgrenzen fachlich zu bestätigen. Unbekannte Zeiten bleiben unbekannt. Die Gewichte aus Abschnitt 9 sind Startannahmen. Vor Stufe 4 sind Mindestfallzahl, Halbwertszeit und Sperrfrist abgelehnter Präferenzen festzulegen.

[Importanleitung, Datenvertrag und Prompt](training-import/README.md)

## Ressourcen und persönliche Vorgaben

- Trainingsstätten gehören zur Organisation. Name und grundsätzlich vorhandene Ressourcen werden zentral gepflegt. Archivieren erhält bestehende Verweise. Endgültiges Löschen ist im Archiv erst möglich, wenn keine Normalwoche und kein Termin der Organisation die Trainingsstätte mehr verwendet. Die Bahnlänge folgt der Trainingsstätte, sofern kein eigener Wert oder explizit unbekannter Zustand gewählt ist.
- Zeitfenster und Termine enthalten die tatsächlich verfügbaren Bahnen und Materialien. Aus fünf vorhandenen Bahnen folgt keine Reservierung. Ein fehlender Materialwert ist offen, `unknown` ist ausdrücklich unbekannt, `[]` bedeutet kein Material. Ein Eintrag ohne Menge bestätigt Verfügbarkeit. Mitgebrachte Ausrüstung ist unabhängig vom Bestand vor Ort.
- Beim Anlegen werden die organisatorischen Angaben der Normalwoche kopiert. Danach aktualisiert ausschließlich die selektive Übernahme die ausgewählten Terminwerte. Persönliche Wünsche werden über die Zeitfenster-ID und den angemeldeten Trainer aufgelöst. Löschen eines Zeitfensters entfernt den Bezug zu den Wünschen. Der Plantext bleibt erhalten.
- [resolveTrainingContext](../apps/rebuild/src/features/training/trainingContext.ts) trennt Rahmen, Ressourcen, explizite Wünsche und Vorgaben der einzelnen Einheit. Gelernte Wünsche, berechnete Ziele und Belastung sind für spätere Slices reserviert. Aus Wochentag und Dauer entstehen keine Ziele.
- [Kataloge](../apps/rebuild/src/features/training/catalog.ts) und [Import v2](training-import/README.md) verwenden dieselben IDs. Bestehende Texte bleiben lesbar. Pauschale Teilstreckenwerte werden nicht ausgewertet. Für spätere kontextgebundene Distanzpräferenzen ist eine eigene Entscheidung erforderlich.

## Prüfnachweis für den Zwischenslice

- Lint, Build, Convex-Typprüfung und 20 Logik-Testdateien bestanden. Die Tests für den Trainingskontext prüfen unter anderem unterschiedliche Trainer, die Verwendung eines Ortes in mehreren Gruppen, Mengen, mitgebrachte Ausrüstung, leere Auswahl und unabhängige Ziel- und Inhaltsangaben. Die Bibliothekstests prüfen v1-Kompatibilität, v2-Vertrag und weiche Präferenzen gegenüber Materialanforderungen.
- 12 Browser-Tests bestanden. Der Wochenablauf verwendet echte Convex-Funktionen mit isolierten Daten und simulierter Sitzung. Geprüft wurden unter anderem die Anlage eines Bads mit fünf Bahnen, Zuweisung einer Bahn, Materialauswahl, persönliche Zielpräferenz, Bausteinauswahl per Tastatur, Neuladen und die selektive Änderung von Material. Sichtprüfung bei 375, 768 und 1440 Pixeln. Kein vollständiger Browserlauf mit echtem Benutzerkonto.
- Deployment und Logprüfung ausschließlich auf dem lokalen Convex-Server. Bestandsdaten werden beim Lesen aufgelöst. Eine Massenmigration findet nicht statt.

## Organisationsbibliothek für Trainingsressourcen

Unter **Organisation → Material** können Eigentümer und Admins Standardmaterial umbenennen oder deaktivieren und eigene Einträge ergänzen. Die bisherigen Standard-IDs bleiben anfangs aktiv. Der Katalog führt deaktivierte Einträge weiter, damit vorhandene Termine, Zeitfenster und Bausteine lesbar bleiben. Reaktivieren verwendet dieselbe ID. Die Materialbibliothek ist keine Bestandszusage.

**Organisation → Trainingsstätten** verwendet dieselben aktiven Materialien für die Ausstattung. Die Pflege ist auch ohne Trainingsgruppe möglich. Im Training wählt man die Trainingsstätte und die tatsächlich reservierten Ressourcen aus. Einmalige Orte bleiben möglich.

Unter **Normalwoche → … → Material der Gruppe** können Trainer eine Teilmenge für die Jahresgruppe auswählen. Neu aktiviertes Material steht standardmäßig zur Auswahl. Die Einstellung gilt für die ganze Gruppe. Persönliche Vorlieben bleiben getrennt. Bestehende Termine behalten ihre Angaben. Neue Übernahmen lassen ausgeblendetes Material aus. Die Bausteinauswahl prüft die aktive Gruppenauswahl und die tatsächliche Verfügbarkeit.

Slice 2 prüft Organisations- und Gruppenfilter zusammen mit den Terminressourcen. Für historische Vergleiche die stabile ID verwenden und deaktivierte Einträge nur als historische Information berücksichtigen. Keine negativen Präferenzsignale aus der Deaktivierung durch die Organisation ableiten.

Die Mutationstests für die Organisationsbibliothek prüfen Rollen, Gruppenfilter, fremde IDs, Umbenennen, Revisionskonflikte und die Erhaltung bestehender Termine. Der Browserablauf prüft die Organisationskomponente und die Normalwoche mit isoliertem Convex-Datenbestand und simulierter Sitzung.
