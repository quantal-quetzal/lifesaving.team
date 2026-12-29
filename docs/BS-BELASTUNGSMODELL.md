# Belastungsempfehlung · 2026.12-v1

Die Kurve zeigt den relativen **Umfang** einer Wassereinheit, keine gemessene Beanspruchung. 100 % entsprechen einer üblichen Grundlageneinheit inklusive Pausen, Ein- und Ausschwimmen. Optional bei der Gruppe Meter und Minuten eintragen. Beide Felder leeren entfernt den Wert. Beispiel mit 2.000 m in 45 min und 90 % für 60 min ergibt 2.400 m. Die Zeit skaliert linear, gerundet auf 50 m oder eine passende Bahnlänge. Die Formel sagt keine Schwimmgeschwindigkeit voraus.

Die Stützpunkte aus Abschnitt 8 des Konzepts stehen in apps/rebuild/src/features/training/load/model.ts. Das Modell ist eine **Heuristik**, keine individuelle physiologische Leistungsdiagnostik. Jeder Mesozyklus beginnt eine eigene Kurve. Drittel werden exakt angesetzt, numerische Werte linear interpoliert, Zonen vom nächsten Stützpunkt übernommen, bei Gleichstand vom früheren. Einzelwochen liegen in der Mitte, im Wettkampf am Ende, im Übergang am Anfang.

Nur ABT/Sprint hat vorgegebene Tabellen. Die übrigen Kombinationen sind vorläufige Varianten. GLT und fehlende Etappe erhalten in Vorbereitung und Wettkampf Technik mit BZ 1–3. AST und HLT verwenden bis zur fachlichen Differenzierung die distanzspezifischen Basiswerte ohne Intensitätsaufschlag. Bei fehlender Distanz gilt Allround. Mittelstrecke erhält mittlere Teilstrecken, Langstrecke längere aerobe Serien. Änderungen der Tabellen erfordern eine neue Profilversion. Alte Empfehlungen werden nicht als tatsächlich trainierte Leistung gespeichert.

## Rücknahme

VITE_LOAD_PLANNING=off beim Frontend-Build blendet die Funktion aus. Der Ausgangsstand ist d9eeb23. Code in umgekehrter Commit-Reihenfolge zurücknehmen. Bei bereits gespeicherten Werten die optionalen Schemafelder samt Validatoren beibehalten, bis die Daten separat gesichert und migriert sind. Keine bestehende Einheit wird durch die Berechnung geändert.

## Wochenverteilung

Die konkrete Woche hat Vorrang, auch bei bewusst gelöschten Terminen. Nur in offenen Wochen dienen noch verfügbare Zeitfenster als Vorschau. Die bestehende Terminlogik respektiert abweichende Wochen und Sperren. Kein Nachholen entfallener Meter und keine automatische Verschiebung von Zyklen (BS-2). Nur Wassertermine mit verfügbarer Bahn zählen. Das Wochenziel summiert die einzelnen Ziele. Beim Termin lässt sich ein eigener Meterwert setzen und durch Leeren zurücksetzen.

Die Rangfolge in load/week.ts ist eine konservative Heuristik. Passender Schwerpunkt, Abstand zu Kraftterminen, Bahnen und Dauer vor Datum, Uhrzeit und ID. Die Schlüsselwörter Sprint und Schnelligkeit werden als Präferenz erkannt. Ab BZ6 höchstens ein intensiver Schwerpunkt, bei Wettkampf in der Woche keiner. Mindestdauer dafür 30 Minuten. Weitere intensive Termine werden als Technik/locker mit BZ 1–3 und 25 % Hauptserienanteil dargestellt. Die App interpretiert keine Übungen und schätzt keine Bahnbelegung aus der Teilnehmerzahl.
