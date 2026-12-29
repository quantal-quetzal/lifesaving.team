# Hauptserien vor der Prüfung · 06a1f4d

```mermaid
flowchart TD
 A[Wassertermin verfügbar?] -->|nein| X[Keine Ausgabe]
 A -->|ja| B[Etappe + Zyklus + Wochenposition]
 B --> C[Kurve interpolieren und letzte erreichte Stufe anwenden]
 C --> D{Technik oder Wettkampfschutz?}
 D -->|ja| E[Lockere Serie oder Sprintaktivierung]
 D -->|nein| F[Phasenprofil übernehmen]
 E --> G{Serienanteil positiv?}
 F --> G
 G -->|nein| H[Erholung]
 G -->|ja| I{Manuelle oder berechnete Meter?}
 I -->|nein| J[Nur Streckenrahmen]
 I -->|ja| K[Dauer + Charakteristik + Wettkampfwoche begrenzen Anzahl]
 K --> L[Rollen und Gewichte wählen]
 L --> M[Obere BZ und Etappenrahmen, Kandidaten nach Meterabweichung]
 M --> N{Alle Serien passen?}
 N -->|ja| O[PDF mit freien Metern]
 N -->|nein| P{Mehr als eine Serie versucht?}
 P -->|ja| Q[Anzahl um eins senken]
 Q --> L
 P -->|nein| R[Hinweis]
```

## Nachschlagen am Stand 06a1f4d

Unter `apps/rebuild/src/features/training/load/` stehen die folgenden Tabellen und Entscheidungen. Mit `git show 06a1f4d:apps/rebuild/src/features/training/load/series.ts` lässt sich die ursprüngliche Auswahl nachlesen.

| Datei | Entscheidung |
|---|---|
| profiles.ts · profiles, sprintProfiles | Wochenposition 0–1, Volumen, Anteil, Distanz, Zonenkorridor und Phasenstufen |
| model.ts · profile, target | Nächster Zonenstützpunkt, lineare Zwischenwerte, Referenzmeter × Minutenverhältnis × Volumen |
| week.ts · distribute | Manuelle Meter zuerst, Technik BZ 1, Wettkampfwoche höchstens eine HS |
| series.ts · rules, combinations | Unter 45 / ab 45 / ab 75 min höchstens 1 / 2 / 3 HS mit 100 / 70+30 / 60+30+10 Prozent |
| series.ts · zones, choices | Etappe × BZ, ganze Bahnen, 25 % Toleranz bei anteiligen Serien, feste Sprintwiederholungen vorrangig |
| series.ts · proposal, weekPdf.ts | Überschrift, Reihenfolge, Wiederholungen, Pausen, BZ, freie Meter |

Pyramidal kombiniert Grundlage, BZ 4 im GLT oder 5 ab ABT und optional BZ 8. Bei zwei Serien kann ein Sprintziel die mittlere Serie ersetzen. Polarisiert kombiniert BZ 2 mit dem schnellen Schwerpunkt. Schwelle kombiniert BZ 4 mit Grundlage und optional Sprint. Bei einer Serie zählt der Schwerpunkt allein.
