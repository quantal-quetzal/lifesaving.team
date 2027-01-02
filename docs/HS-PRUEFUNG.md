# Fachprüfung der Hauptserien

[Ausgangsalgorithmus](HS-AUSGANGSLAGE.md) · [Aktuelle Kurzfassung](HAUPTSERIEN.md)

## Stichprobe

4 synthetische Sprintgruppen mit 1.600 / 1.900 / 2.800 / 3.600 m pro Stunde für GLT / ABT / AST / HLT. Die Referenzen sind Testdaten. 5 Phasen × sämtliche Wochen aus Phasen von 1, 2, 4 und 6 Wochen × 25- und 50-m-Bahn × 30, 44, 45, 60, 74, 75, 90 und 120 Minuten ergeben mit den vier Gruppen 4.160 Termine. Dazu 400 Kombinationen mit Wettkampfabständen, manuellem Meterziel und Technik als Gegenprobe.

Geprüft wurden berechnete Serien und die gemeinsamen Ausgabetexte von App und PDF. Je Stand wurden 20 echte Wochen-PDFs mit je sechs Terminen erzeugt und die ausgelesenen Termin- und Serienzeilen gezählt. Die fachliche Detailprüfung erfolgte stichprobenartig. Keine gemessenen Trainingswirkungen, keine Aussage über individuelle Ermüdung.

| Merkmal in der Matrix | Ausgangslage | Aktuell |
|---|---:|---:|
| EZ mit BZ 5 von 832 | 460 | 0 |
| GZ mit BZ 5 von 832 | 468 | 72 |
| Ohne Serie außerhalb ÜZ von 3.328 | 6 | 0 |
| Sprint hinter anderer Serie | 1.153 | 0 |
| ÜZ ohne feste Serie | 832 | 832 |

**Schwerpunkte und Sprintprofil** · Über alle 16 Kombinationen aus A, KA, S und SA ergeben sich 66.560 Fälle. In isolierten Einzelterminen sind Zonenfolge, Serienzahl und Meterziel für alle 16 Varianten gleich. 96 zusätzliche Paarungen prüfen die Verschiebung in der Woche über vier Etappen, beide Bahnlängen, drei Termindauern und zwei GZ-Positionen. Beide Terminziele bleiben erhalten. Die schnellen Meter nehmen je Zone nicht zu. Weitere Tests prüfen den gegenseitigen Tausch zwischen zwei 90-Minuten-Terminen und die Stabilität nach dem Speichern der Plantexte. Bei den je 832 Fällen ohne Schwerpunkt enthalten im EZ 384 Termine BZ 8, im GZ 318 Termine BZ 8 und 42 Termine BZ 7. Im VZ enthalten 288 Termine BZ 7. Die Häufigkeiten beschreiben die Testmatrix. Sie sind keine empfohlenen Wochenquoten.

## Fachliche Entscheidungen

1. **Belastung nach Phase.** Im ABT-EZ 1/4 bei 60 Minuten folgen auf 4 × 100 m BZ 2 weitere 4 × 50 m BZ 3 mit 10–15 s Pause. Im GZ 3/4 erhält dieselbe Gruppe 8 × 50 m BZ 5 als zweite Serie. In der Entlastung folgen auf 4 × 150 m BZ 2 noch 5 × 50 m BZ 3.
2. **Reiz präzise benennen.** Eine [Untersuchung zu 50- und 100-m-Intervallen](https://pubmed.ncbi.nlm.nih.gov/16293903/) zeigt unterschiedliche Sauerstoffaufnahme bei veränderter Intervallstruktur und deutliche individuelle Streuung. Die App bezeichnet BZ 5 als hohe aerobe Intensität. Weder die 200-m-Schwelle noch die Pausen wurden aus dieser Studie abgeleitet. Die Schwelle ist eine konfigurierbare Trainerentscheidung gegen sehr kleine intensive Ergänzungen.
3. **Schnelligkeit in frischem Zustand.** Statt der früheren letzten Position steht der Sprint nach dem Einschwimmen zuerst. Die lockere Restbahn zählt zum Umfang. Vollständig erholen und bei Tempoverlust abbrechen. [Erholungsversuche über 8 × 25 m](https://pubmed.ncbi.nlm.nih.gov/17213885/) zeigen, dass die Erholungsform die Leistung beeinflussen kann. Reihenfolge und Abbruchhinweis sind praktische Ableitungen. Für BZ 6 legt der Trainer Tempo und Pause anhand der Zieldisziplin fest.
4. **Kurze Einheiten.** In BZ 1 und 2 ist bei fehlender Intervalllösung eine durchgehende Strecke ohne Pausenangabe möglich. Drei Termine enthalten eine solche Strecke.
5. **Wettkampfnähe.** Auch Schwellenserien weichen ab dem Vortag bis zum Wochenabschluss lockerer Arbeit. Kalenderwochen werden einzeln betrachtet. Ein Montagstermin in der nächsten Woche ist daher vom Trainer selbst zu berücksichtigen.

Die [systematische Übersicht zu Elite-Schwimmern](https://pubmed.ncbi.nlm.nih.gov/33952709/) betrachtet die Intensitätsverteilung über Trainingszeiträume. Die Rollen in einer Einheit sind eine Planungshilfe. Die tatsächliche Wochenverteilung, Zeit für Pausen, individuelle Geschwindigkeit und die Übertragbarkeit auf Rettungsdisziplinen bleiben Traineraufgaben.

## Wiederholen

In `apps/rebuild` erzeugt der folgende Aufruf zusätzlich die PDF-Dateien und eine JSON-Datei mit den sichtbaren Serien. Ohne HS_REPORT schreibt der Test keine Dateien.

```sh
HS_REPORT=/tmp/hs node --import tsx --test --test-isolation=none tests/mainSetMatrix.test.ts
pdftotext -layout /tmp/hs-ABT-INTRODUCTION.pdf -
```

## Pausen je Etappe

Die Ausbildungsetappe bestimmt die zulässigen Arbeitsstrecken und Belastungszonen. Für dieselbe Strecke in derselben Zone gilt derselbe Ausgangswert. Die Etappe allein gibt weder die individuelle Schwimmzeit noch die biologische Reife an. Eine [Meta-Analyse zur Ermüdbarkeit](https://pubmed.ncbi.nlm.nih.gov/36388129/) zeigt belastungsabhängige Unterschiede und begrenzte Daten für Jugendliche. Daraus lässt sich kein fester Sekundenaufschlag ableiten.

| Etappe | Prüfung und Konsequenz |
|---|---|
| GLT | Regulär BZ 1–4 und 8, BZ 7 punktuell im GZ auf der 25-m-Bahn. Bei BZ 4 nur 50 m mit 15–20 s. Technik und Zieltempo beobachten. Keine Verkürzung aufgrund des Alters. [Kinder und Jugendliche bei kritischer Geschwindigkeit](https://www.mdpi.com/2075-4663/7/1/25) zeigten bei 10 × 200 m mit 35–45 s Pause im Gruppenmittel vergleichbare Laktatwerte zum jeweiligen maximalen Laktatgleichgewicht. Das Protokoll validiert keine 50-m-Pause. |
| ABT | BZ 4 bis 100 m, BZ 5 nur 50 m. Bei 50 m folgen auf 15–20 s in BZ 4 die 20–30 s der BZ 5. [Intervalle bei jugendlichen Schwimmern](https://pubmed.ncbi.nlm.nih.gov/21459668/) zeigen, dass auch bei konstantem Verhältnis von Belastung zu Pause mit der Wiederholungsstrecke das passende Tempo variieren kann. |
| AST | BZ 4 bis 150 m. Für 150 m liegen 25–35 s zwischen den Vorgaben für 100 und 200 m. In BZ 5 erhalten bevorzugte 100er 30–40 s. [8 × 100 m bei vVO₂max](https://pubmed.ncbi.nlm.nih.gov/16293903/) wurden mit 30 s untersucht. Die obere Grenze ist ein Spielraum für den Tempoerhalt. |
| HLT | BZ 4 bis 200 m mit 30–45 s. Keine automatische Verkürzung bei höherer Leistung. BZ 7 steigt von 50–70 s über 90–150 s auf 120–180 s bei 25, 50 und 75 m. Ein [Versuch mit Elite-Schwimmern](https://pubmed.ncbi.nlm.nih.gov/18979341/) verwendete bei 50 Yards einen zweiminütigen Abgang, also weniger als zwei Minuten reine Pause. Das ist keine direkte Validierung des 50-m-Korridors. |

**Übergreifend.** BZ 1 hat bei Wiederholungen 5 s Pause. Eine durchgehende Strecke bleibt ohne Pause. BZ 2 und 3 haben kurze, mit der Strecke ansteigende Pausen. BZ 6 erfordert die konkrete Wettkampfaufgabe. In BZ 8 zählt die schnelle Teilstrecke und vollständige Erholung. Die Restbahn sehr locker schwimmen. [Bei 8 × 25 m mit 120 s Pause](https://pubmed.ncbi.nlm.nih.gov/20093974/) verschlechterte relativ intensive aktive Erholung die Sprintleistung. Die genauen Sekundenbereiche sind Trainerentscheidungen innerhalb der [Zonensystematik](TRAININGSPLANUNG_REGELWERK.md#welche-vorgaben-gelten-je-belastungszone), keine empirisch ermittelten Optima.

Automatisch geprüft wurden die zulässigen Kombinationen je Etappe auf steigende oder gleiche Pausengrenzen bei längeren Strecken sowie bei gleicher Strecke von BZ 1 bis 5. Die 4.160 Standardfälle erzeugten 1.636 GLT-, 1.636 ABT-, 1.630 AST- und 1.636 HLT-Serien. BZ 1 kommt gesondert in den Technikfällen vor.
