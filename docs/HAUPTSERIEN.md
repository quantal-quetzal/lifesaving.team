# Wie entsteht mein Trainingsvorschlag?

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

**Unter 45 Minuten** höchstens eine HS, **ab 45** zwei, **ab 75** drei. Die Aufteilung beträgt 100 %, 70/30 % oder 60/30/10 %. Bei polarisierten Einheiten bleibt es bei maximal zwei. Zusatzsprints kommen nach dem Einschwimmen zuerst.

Das manuelle Meterziel hat Vorrang. Sonst skaliert die App die Gruppenreferenz mit Termindauer und Wochenfaktor. Fehlen beide Angaben, gibt es nur einen Streckenrahmen. Die restlichen Meter plant der Trainer. In Wettkampfwochen gibt es höchstens eine HS.

**Beispiel** · ABT, 1.900 m pro Stunde, GZ 4/4, 60 Minuten, 25-m-Bahn ohne Sonderziel. 80 % Umfang ergeben 1.500 m gerundet. Davon sind 35 % für Serien vorgesehen. Die App wählt 2 × 200 m BZ 2 und 2 × 75 m BZ 3. Es bleiben 950 m frei.

[Etappen und Pausen](TRAININGSPLANUNG_REGELWERK.md#welche-vorgaben-gelten-je-belastungszone) · [Konfiguration](BS-BELASTUNGSMODELL.md) · [Prüfbericht](HS-PRUEFUNG.md)
