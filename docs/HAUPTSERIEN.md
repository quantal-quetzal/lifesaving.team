# Wie entsteht mein Trainingsvorschlag?

Bei BZ 8 zeigt der Arbeitsbogen die schnelle Strecke mit B für Blockstart oder W für Wasserstart. Der lockere Bahnrest zählt zum Umfang. [Sprintziele und Pausen je Etappe](TRAININGSPLANUNG_REGELWERK.md#schnelligkeit-in-bz-8)

Unter `/trainingsplanung` lassen sich drei Beispieleinheiten ohne Anmeldung oder Gruppendaten durchspielen. „Rechenweg“ zeigt die Auswahl für eine Einheit, „Regelwerk“ die zugrunde liegenden Tabellen. Änderungen bleiben bis zum Neuladen im Browser.

**Die Phase bestimmt das Ziel, die Etappe die geeigneten Strecken.** Jeder Wassertermin wird für sich geplant.

```mermaid
flowchart TD
 A[Etappe + Phase + Planwoche] --> B[Schwerpunkt und Umfang]
 B --> C{Übergang?}
 C -->|ja| D[Keine feste Serie]
 C -->|nein| E[Trainingsziel und Wettkampfnähe beachten]
 E --> F[Meterziel × Serienanteil]
 F --> G[Zeitfenster und Charakteristik bestimmen die Rollen]
 G --> H[Je Rolle genau eine BZ mit Strecke und Pause]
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

**SA im Rettungssprint** · Bei pyramidalem Profil kann „SA“ im GZ vor der letzten Woche oder im VZ die zweite Serie prägen. [Schwerpunkte je Einheit](TRAININGSPLANUNG_REGELWERK.md#konditionelle-schwerpunkte-je-einheit) Im GLT nur punktuell einsetzen. [Serien und Blockpausen](TRAININGSPLANUNG_REGELWERK.md#schnelligkeitsausdauer-im-rettungssprint)

**Unter 45 Minuten** höchstens eine HS, **ab 45** zwei, **ab 75** drei. Die Aufteilung beträgt 100 %, 70/30 % oder 60/30/10 %. Bei polarisierten Einheiten bleibt es bei maximal zwei. Zusatzsprints kommen nach dem Einschwimmen zuerst.

Das manuelle Meterziel hat Vorrang. Sonst skaliert die App die Gruppenreferenz mit Termindauer und Wochenfaktor. Fehlen beide Angaben, gibt es nur einen Streckenrahmen. Die restlichen Meter plant der Trainer. In Wettkampfwochen gibt es höchstens eine HS.

**Beispiel** · ABT, 1.900 m pro Stunde, GZ 4/4, 60 Minuten, 25-m-Bahn ohne Sonderziel. 90 % Umfang ergeben 1.700 m gerundet. Davon sind 35 % für Serien vorgesehen. Die App wählt 2 × 200 m BZ 2 und 2 × 100 m BZ 3. Es bleiben 1.100 m frei.

[Etappen und Pausen](TRAININGSPLANUNG_REGELWERK.md#welche-vorgaben-gelten-je-belastungszone) · [Konfiguration](BS-BELASTUNGSMODELL.md) · [Prüfbericht](HS-PRUEFUNG.md)

## Arbeitsbogen für die Saisonbesprechung

Über **Saison als PDF** lassen sich Saisonübersicht und einzelne Makrozyklen kombinieren. Im Makrozyklus öffnet **PDF** den Dialog mit diesem Zyklus als Vorauswahl. [Beispiel mit zehn Wochen und drei Wasserterminen](Arbeitsbogen-Beispiel.pdf)

Jede Spalte steht für eine Woche und bleibt auf allen Seiten gleich breit. Bei vielen Terminen stehen Strecke, BZ und Pause in Sekunden in einer Zeile. Nur freie Flächen werden für Notizen genutzt. Die grüne Linie zeigt den Umfang relativ zur Gruppenreferenz auf einer Skala von 50 bis 120 %. Der Hintergrund markiert die Phase. Über der Phase stehen Zeiträume als Linien und Wettkämpfe als Punkte. Die Zahlen im farbigen Band nennen alle vorgeschlagenen Belastungszonen der Woche. Sie zeigen keine Meterverteilung. Bei BZ 8 stehen nur die schnellen Meter im Feld. Den Rest der Bahn locker schwimmen.

Die Kurve zeigt das Phasenprofil. Die Terminzeilen berücksichtigen zusätzlich Trainingsziele, Wettkämpfe, Sonderwochen und Sperren. Ein Stern markiert konkret geplante Wochen einschließlich individueller Meterziele. Auch unvollständige und bewusst geleerte Wochen bleiben so erhalten. Sonst gilt die aktuelle Normalwoche. Die Kürzel A, S, SA und KA zeigen die gewählten Schwerpunkte. Bei fehlender Referenz stehen Streckenbereiche anstelle der Wiederholungszahlen. „Offen“ bezeichnet Wochen ohne nutzbares Phasenprofil.
