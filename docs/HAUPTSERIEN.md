# Wie entsteht mein Trainingsvorschlag?

Bei BZ 8 zeigt der Arbeitsbogen die schnelle Strecke. Die Startart ist frei. Der lockere Bahnrest zählt zum Umfang. [Sprintziele und Pausen je Etappe](TRAININGSPLANUNG_REGELWERK.md#schnelligkeit-in-bz-8)

Unter `/trainingsplanung` lassen sich drei Beispieleinheiten ohne Anmeldung oder Gruppendaten durchspielen. „Rechenweg“ zeigt die Auswahl für eine Einheit, „Regelwerk“ die zugrunde liegenden Tabellen. Änderungen bleiben bis zum Neuladen im Browser.

**Die Phase bestimmt das Ziel, die Etappe die geeigneten Strecken.** Die App ordnet die vorgesehenen Reize den Schwerpunkten der Woche zu und bemisst die Serien passend zum Termin.

```mermaid
flowchart TD
 A[Etappe + Phase + Planwoche] --> B[Schwerpunkt und Umfang]
 B --> C{Übergang?}
 C -->|ja| D[Keine feste Serie]
 C -->|nein| E[Trainingsziel und Wettkampfnähe beachten]
 E --> F[Meterziel × dauerabhängiger Serienanteil]
 F --> G[Zeitfenster und Charakteristik bestimmen die Rollen]
 G --> M[S und SA prüfen, zuerst gegenseitig tauschen]
 M --> H[Je Rolle genau eine BZ mit Strecke und Pause]
 H --> I{Passt alles?}
 I -->|ja| J[Sprints zuerst, freie Meter ausweisen]
 I -->|nein| K[Eine Serie weniger, Schwerpunkt behalten]
 K --> H
 K -->|Schon bei einer Serie| L[Hinweis]
```

| Phase | Typischer Vorschlag im Rettungssprint |
|---|---|
| Einleitung | Locker beginnen, BZ 2 + 3 |
| Grundlage | BZ 3 + 4. Am Belastungsgipfel ab ABT BZ 3 + 5 bei mindestens 200 m Teilziel. In der Entlastung BZ 2 + 3 |
| Vorbereitung | GLT startet aerob und geht zum Sprint über. Ab ABT zuerst Schwelle, dann wettkampfspezifische Ausdauer und Schnelligkeitsausdauer |
| Wettkampf | Kurze schnelle Serien, zum Höhepunkt weniger Wiederholungen |
| Übergang | Freies Erholen |

**Sprintprofil** · Am Ende eines mehrwöchigen EZ und in GZ-Woche 2 vor der Entlastung ist BZ 8 schon bei zwei Serien möglich. In der vorletzten Woche eines GZ ab vier Wochen ist bei drei passenden Serien BZ 7 vorgesehen. Ab ABT beginnt die polarisierte VZ-Phase bei 25 % der Phasenposition, BZ 7 bei 60 %. [Schwerpunkte](TRAININGSPLANUNG_REGELWERK.md#konditionelle-schwerpunkte-je-einheit) können passende Ergänzungen verschieben oder tauschen, auch zwischen gleich langen Terminen. Beide müssen Platz für die Ergänzung haben. Die schnellen Meter dürfen dabei sinken. Gespeicherte Texte beeinflussen die Berechnung nicht.

**Wie viele Meter?** Bis 45 Minuten gilt der Phasenwert plus fünf Prozentpunkte. Vom zusätzlichen Umfang gehen 80 % ins Serienbudget. So werden bei 90 Minuten aus 45 % im GZ insgesamt 65 %. ÜZ, Wettkampfschutz und Aktivierung bleiben ausgenommen.

**Wiederholungen** · Bevorzugt 4, 5, 6, 8, 10, 12 und weiter in Zweierschritten. Ab 400 m sind auch zwei oder drei regulär möglich, bei kürzeren Strecken als Reserve.

**Unter 45 Minuten** höchstens eine HS, **ab 45** zwei, **ab 75** drei. Die Ausgangsverteilung beträgt 100 %, 70/30 % oder 60/30/10 %. Meter oberhalb der Obergrenze einer schnellen zweiten Serie gehen an den aeroben Teil. Bei polarisierten Einheiten bleibt es bei maximal zwei. Zusatzsprints kommen nach dem Einschwimmen zuerst.

Das manuelle Meterziel hat Vorrang. Sonst skaliert die App die Gruppenreferenz mit Termindauer und Wochenfaktor. Fehlen beide Angaben, gibt es nur einen Streckenrahmen. Die restlichen Meter plant der Trainer. In Wettkampfwochen gibt es höchstens eine HS.

**Beispiel** · ABT, 1.900 m pro Stunde, GZ 4/4, 60 Minuten, 25-m-Bahn ohne Sonderziel. 90 % Umfang ergeben 1.700 m gerundet. Davon sind 50 % für Serien vorgesehen. Die App wählt 4 × 150 m BZ 2 und 5 × 50 m BZ 3. Es bleiben 850 m frei.

[Etappen und Pausen](TRAININGSPLANUNG_REGELWERK.md#welche-vorgaben-gelten-je-belastungszone) · [Konfiguration](BS-BELASTUNGSMODELL.md) · [Prüfbericht](HS-PRUEFUNG.md)

## Arbeitsbogen für die Saisonbesprechung

Über **Saison als PDF** lassen sich Saisonübersicht und einzelne Makrozyklen kombinieren. Im Makrozyklus öffnet **PDF** den Dialog mit diesem Zyklus als Vorauswahl. [Beispiel mit zehn Wochen und drei Wasserterminen](Arbeitsbogen-Beispiel.pdf)

Jede Spalte steht für eine Woche und bleibt auf allen Seiten gleich breit. Bei vielen Terminen stehen Strecke, BZ und Pause in Sekunden in einer Zeile. Nur freie Flächen werden für Notizen genutzt. Die grüne Linie zeigt den Umfang relativ zur Gruppenreferenz auf einer Skala von 50 bis 120 %. Der Hintergrund markiert die Phase. Über der Phase stehen Zeiträume als Linien und Wettkämpfe als Punkte. Die Zahlen im farbigen Band nennen alle vorgeschlagenen Belastungszonen der Woche. Sie zeigen keine Meterverteilung. Bei BZ 8 stehen nur die schnellen Meter im Feld. Den Rest der Bahn locker schwimmen.

Die Kurve zeigt das Phasenprofil. Die Terminzeilen berücksichtigen zusätzlich Trainingsziele, Wettkämpfe, Sonderwochen und Sperren. Ein Punkt vor der Dauer kennzeichnet einen gespeicherten Plantext. Die HS bleiben Vorschläge. Ein Stern markiert konkret geplante Wochen einschließlich individueller Meterziele. Auch unvollständige und bewusst geleerte Wochen bleiben so erhalten. Sonst gilt die aktuelle Normalwoche. Die Kürzel A, S, SA und KA zeigen die gewählten Schwerpunkte. Bei fehlender Referenz stehen Streckenbereiche anstelle der Wiederholungszahlen. „Offen“ bezeichnet Wochen ohne nutzbares Phasenprofil.
