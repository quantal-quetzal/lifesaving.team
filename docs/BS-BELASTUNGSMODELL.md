# Belastungsempfehlung · 2026.12-v2

Die Kurve zeigt den relativen **Umfang** einer Wassereinheit, keine gemessene Beanspruchung. 100 % entsprechen einer üblichen Grundlageneinheit inklusive Pausen, Ein- und Ausschwimmen. Optional bei der Gruppe Meter und Minuten eintragen. Beide Felder leeren entfernt den Wert. Beispiel mit 2.000 m in 45 min und 90 % für 60 min ergibt 2.400 m. Die Zeit skaliert linear, gerundet auf 50 m oder eine passende Bahnlänge. Die Formel sagt keine Schwimmgeschwindigkeit voraus.

Das [Trainerhandbuch](TRAININGSPLANUNG_REGELWERK.md) erklärt die Entscheidungen. Die Stützpunkte aus Abschnitt 8 des Konzepts stehen in apps/rebuild/src/features/training/load/profiles.ts. Das Modell ist eine **Heuristik**, keine individuelle physiologische Leistungsdiagnostik. Jeder Mesozyklus beginnt eine eigene Kurve. Drittel werden exakt angesetzt, numerische Werte linear interpoliert, Zonen vom nächsten Stützpunkt übernommen, bei Gleichstand vom früheren. Einzelwochen liegen in der Mitte, im Wettkampf am Ende, im Übergang am Anfang.

ABT/Sprint und GLT/Sprint besitzen eigene Regeln. Die anderen Kombinationen sind vorläufige Varianten. Details und Entscheidungshistorie stehen im Trainerhandbuch. Änderungen der Tabellen erfordern eine neue Profilversion. Bestehende Plantexte werden nicht verändert.

## Rücknahme

VITE_LOAD_PLANNING=off beim Frontend-Build blendet die Funktion aus. Der Ausgangsstand ist d9eeb23. Code in umgekehrter Commit-Reihenfolge zurücknehmen. Bei bereits gespeicherten Werten die optionalen Schemafelder samt Validatoren beibehalten, bis die Daten separat gesichert und migriert sind. Keine bestehende Einheit wird durch die Berechnung geändert.

## Wochenverteilung

Die konkrete Woche hat Vorrang, auch bei bewusst gelöschten Terminen. Nur in offenen Wochen dienen noch verfügbare Zeitfenster als Vorschau. Die bestehende Terminlogik respektiert abweichende Wochen und Sperren. Kein Nachholen entfallener Meter und keine automatische Verschiebung von Zyklen (BS-2). Nur Wassertermine mit verfügbarer Bahn zählen. Das Wochenziel summiert die einzelnen Ziele. Beim Termin lässt sich ein eigener Meterwert setzen und durch Leeren zurücksetzen.

Die Rangfolge in load/week.ts ist eine konservative Heuristik. Passender Schwerpunkt, Abstand zu Kraftterminen, Bahnen und Dauer vor Datum, Uhrzeit und ID. Die Schlüsselwörter Sprint und Schnelligkeit werden als Präferenz erkannt. Ab BZ6 höchstens ein intensiver Schwerpunkt, bei Wettkampf in der Woche nur eine ausdrücklich konfigurierte Sprintaktivierung mit mindestens zwei Kalendertagen Vorlauf und höchstens vier Wiederholungen. Mindestdauer dafür 30 Minuten. Weitere intensive Termine werden als Technik/locker mit BZ 1–3 und 25 % Hauptserienanteil dargestellt. Die App interpretiert keine Übungen und schätzt keine Bahnbelegung aus der Teilnehmerzahl.

## Hauptserien und Zeitprüfung

Die Empfehlung im Editor aufklappen. Einheiten bleiben frei beschreibbar. Die Anzeige vergleicht den vom Interpreter lesbaren Plan mit dem Ziel. Unvollständige Summen erlauben keinen zuverlässigen Vergleich. Der Editor zeigt keine Zeitprüfung und fragt keine Tempi ab. Damit wird vorerst höchstens eine Hauptserie empfohlen. Die folgenden Regeln für Zeitprüfung und zweite Serie bleiben intern verfügbar.

In load/series.ts stehen die veränderbaren Regeln. Hauptserienanteile beziehen sich auf Meter. Innerhalb von ±10 % werden ganze Kombinationen mit mindestens zwei Wiederholungen und praktikablen Teilstrecken geprüft. Bei GLT-Sprinthauptserien ersetzen feste Wiederholungen den Anteil und die Toleranz. Je Bahn sind 12,5 m schnell, der Rest locker. Die Zeitprüfung zählt diese lockeren Meter zum übrigen Umfang. Ohne Bahnlänge ist die Orientierung vorläufig auf 25 m bezogen. Der Übergang bleibt ohne Hauptserie.

Ab 45 Minuten kann eine aerobe Schlüsseleinheit im Grundlagenzyklus um Schnelligkeit ergänzt werden. Der zweite Reiz muss ausdrücklich gewünscht sein (Schwerpunkt Sprint/Schnelligkeit am Termin). 65/35 ist der erste Ansatz, der kurze Reiz bleibt auf 150 m begrenzt. Ohne gesicherte Zeit bleibt eine Hauptserie. BZ8 steht hier für kurze Schnelligkeit mit Erholung, keine zweite umfangreiche anaerobe Serie.

Die Prüfung rechnet mit den eingegebenen Sekunden je 100 m, auch für die restlichen Meter. Für jede Wiederholung außer der letzten gilt die obere Pausengrenze. 12 % Organisationsreserve plus 90 Sekunden für den Serienwechsel sind vorläufige Annahmen. Die zweite Serie entfällt zuerst. Danach werden passende Distanzen innerhalb des Korridors geprüft. Bleibt ein Konflikt, ist der Zielumfang zu prüfen. Niemals Pausen verkürzen oder einen geschriebenen Plan überschreiben. „Zeit rechnerisch möglich“ gilt für mindestens eine Kombination, nicht für den eingegebenen Plan. Bei fehlenden Geschwindigkeiten keine Bestätigung.

## Prüfung vom 29.12.2026

Lint, Produktionsbuild, Convex-Typprüfung und 27 Logik-Testdateien erfolgreich. 27 Browser-Tests mit Fixtures, darunter Wochen- und Editorabläufe bei 375, 768 und 1440 px. Lokaler Convex-Push und Testabfrage erfolgreich. Kein angemeldeter Cloud-End-to-End-Test.
