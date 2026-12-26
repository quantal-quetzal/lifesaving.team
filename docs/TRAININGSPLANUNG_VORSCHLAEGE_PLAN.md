# Trainingsvorschläge und Feedback · Umsetzung im Rebuild

## Ausgangslage und Grenze

Der ursprüngliche Editor in `src/client/coach` zerlegt Text mit `markdown.ts`, `series.ts` und `interpretation.ts` in Lesarten, Strecken, Pausen und Abgänge. Der Rebuild nutzt diesen lokalen Interpreter direkt für Vorschau, Lesen und die Gegenprüfung generierter Entwürfe. Der strukturierte Import bleibt getrennt. Aus Freitext werden keine Lernsignale erzeugt.

## Slice 2 · Stand und Wiedereinstieg

### Slice 2b · Umgesetzt

**Trainingsplaneditor.** Die sichtbare Fläche folgt der Bildschirmtastatur über VisualViewport. Beim Verkleinern hält der Editor die aktive Zeile im Blick. Im kompakten Modus bleiben Vorschau und Speichern sichtbar. Die Tests simulieren Öffnen, Schließen und erneutes Öffnen bei 90 Zeilen. Die Prüfung mit echten Android- und iOS-Tastaturen steht aus.

**Saison als PDF.** Der Menüpunkt erzeugt lokal über html2canvas-pro und pdf-lib ein A4-Querformat mit bis zu vier Makros pro Seite. Die gerenderten Seiten sind Bilder. Der native Browserdruck bleibt über die Druckfunktion des Browsers verfügbar. Beide Wege nutzen dieselbe Saisonansicht, denselben Zeitmaßstab und die Fußzeile „lifesaving.team - Felix Gehring, 2027“. Ereignismarker liegen auf einer gemeinsamen Linie, Schulferien etwas tiefer. Bei Kollisionen haben A-Wettkämpfe Vorrang. Die zwei Beschriftungszeilen vergeben Platz zuletzt an Feiertage. Auch bei entfallender Beschriftung bleibt der Marker erhalten.

**Grenzen je Trainingsvorschlag.** In „Zeitraum bearbeiten“ sind maximale Meter und höchste BZ auf jeder Ebene optional. Die engste Grenze der zum Datum gehörenden Saison, des Makros, Mesos und Mikros gilt. Bei BZ-Grenze scheiden Varianten ohne Zone aus. Eine Neuberechnung darf Zyklen mit Grenzen nicht still entfernen. Ein Ausfall oder widersprüchliche Normalwochen sperren den automatischen Entwurf. Qualitative Belastungshinweise bleiben sichtbar. Die Kalenderanzeige von Schulferien und Feiertagen ist davon unabhängig.

**Zeit und Bewertung.** Unter „Zeitannahmen“ lassen sich Sekunden pro 100 m als Ersatz für fehlende Schwimmzeiten und Sekunden je Materialwechsel eingeben. Die Werte gelten für diesen Entwurf. Die Berechnung verwendet die letzte Schwimmzeit ohne anschließende Pause, addiert angegebene Aufbauzeiten und zählt jeden Wechsel der verwendeten Materialarten einmal. Fehlende Zeitwerte lassen die Dauer offen. Die Bewertung in `library/sequence.ts` gewichtet Zielabdeckung mit 30, Organisation anhand der Materialwechsel mit 20 und Vorlieben mit 15. Nur verfügbare Kriterien gehen in die Gewichtssumme ein. Der Entwurf zeigt die Anteile unter „Bewertung“. Die Gewichtung bleibt im Code konfigurierbar.

### Wiedereinstieg

Im Planeditor unter **Bausteine → Einheit vorschlagen** eine Zielstrecke und optional eine Schwerpunktzone angeben. Voraussetzung ist mindestens eine Struktur in der persönlichen Bibliothek. Mit der Beispielbibliothek funktionieren etwa 1.100 m mit BZ 3. Die Struktur gibt die Reihenfolge der Bausteine vor, pro Vorkommen wird eine Variante gewählt. Der Fokus verlangt mindestens eine Serie der Zone. Der Vorschlag wird am Cursor eingefügt und erst mit Speichern übernommen. Die Prüfungen beziehen sich auf den Entwurf allein.

Das gemeinsame Textformat nutzt Markdown-Überschriften und eine Serie je Zeile, etwa `4 × 50 m Kraul, BZ3, P. 15 s` oder `2 × 100 m Rücken, Abgang 120 s`. Für einen künftigen Textimport liefert `checkTrainingText` Serien und offene Fragen. Herkunft, Material und nicht eindeutige Angaben müssen vor einem Import in v2 bestätigt werden.

[Suche](../apps/rebuild/src/features/training/library/proposal.ts) verwendet Terminbedingungen und persönliche Vorgaben. Maximal 256 Zwischenstände pro Schritt, 100 Serien pro Struktur und 50.000 Erweiterungen. Kein Treffer beweist keine Unlösbarkeit. Zeitrechnung ohne abschließende Pause, mit angegebenem Aufbau. Wechselzeiten ohne Zeitannahme bleiben offen. Unbekannte Dauer wird ausgewiesen.

**Nächster Slice 3** Historische Vergleiche mit ausgewiesener Datenabdeckung. Erst bei verlässlicher Historie Progression, Kontinuität und Variation in die Bewertung übernehmen.

`trainingPlans` enthält Saisonprofil und Zyklen. Die Normalwoche der Jahresgruppe enthält Slots, `schedule.ts` erzeugt daraus geschützte Einzeltermine mit `sourceSlot`. `trainingSessions.plan` bleibt der manuell editierbare Text. Ein Bibliotheksimport darf weder Termine anlegen noch Plantext ändern.

## Reihenfolge und Abnahme

1. **Grundlagen und nutzbarer Import.** Ein versionierter Vertrag für Serienvarianten, Strukturen, Historie und Ausgangspräferenzen. Persönliche Bibliothek je Trainer und Jahresgruppe. Slotbedingungen in den Termin kopieren. Im Editor eine passende, explizit erlaubte Variante von Hand einfügen. Fehlende Voraussetzungen anzeigen. Wiederholungen, Teilimporte, manuelle Korrekturen, Rechte und Konflikte testen. Umgesetzt.
   **Zwischenslice Ressourcen und Präferenzen** ist umgesetzt. Die gemeinsame Grundlage ist unten beschrieben.
2. **Einzelne Einheit.** Den aufgelösten Kontext um Gruppe, Saison, Meso, Woche und Belastungsvorgaben ergänzen. Periodisierung vor persönlichen Wünschen berücksichtigen. Materialwechsel und Aufbau erst für eine vollständige Folge bewerten. Strukturen mit begrenzter Suche besetzen. Harte Filter vor Bewertung. Fehlende Kriterien aus der Gewichtssumme entfernen. Stabile IDs brechen Gleichstände. Unabhängige Schlussprüfung auf Meter, Zonen, Zeit, Reihenfolge und Material. Regression für das 1.900-m-Beispiel und unlösbare Ziele. Nur nach Bestätigung speichern.
3. **Historische Vergleiche.** Ähnlichkeit über getrennte Katalog-IDs, Zonen und Ressourcen mit ausgewiesener Datenabdeckung berechnen. Vergleichbare Einheiten und Unterschiede zeigen. Herkunft und Sicherheit erhalten. Keine Wirksamkeit aus Häufigkeiten ableiten.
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
