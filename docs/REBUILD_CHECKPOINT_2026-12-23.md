# Rebuild-Checkpoint — 23.12.2026

Dieser Stand dokumentiert die Pause und die anschließende explizite Wiederaufnahme mit einem Trainingsgruppen-Slice. Das ursprüngliche visuelle Kader-Gate bleibt offen, wurde aber durch den späteren expliziten Auftrag nicht zum Blocker für diesen Slice.

## Fortsetzung: Jahresgruppen (23.12.2026)

Der Nutzer hat anschließend explizit den Slice **Gruppe und Mitglieder** beauftragt. Die Trainingsgruppe trägt jetzt das Jahr direkt und steht damit für eine Jahresbesetzung. Die Standardansicht zeigt das aktuelle Jahr; frühere und nächste Jahre bleiben auswählbar. „In {Jahr} übernehmen“ legt eine neue Gruppe samt separater Saisonwurzel und kopiert aktive Mitglieder. Mitgliederzuordnungen sind unabhängig je Jahresgruppe. Ein Archivzustand ist nicht vorgesehen.

Das Modell bleibt bewusst erweiterbar: Die Saison bleibt als eigener `trainingPlans`-Knoten im Convex-Schema. Die Planungs-UI und Makro-/Meso-/Mikro-/Training-Knoten kommen erst in nachfolgenden Slices. Legacy-Planungsdaten werden nicht automatisch übernommen.

Während des Convex-Gates wurde im lokalen Dev-Deployment inkompatibler alter Trainingsdatenbestand gefunden. Entsprechend der expliziten Freigabe des Nutzers wurden ausschließlich Trainingsgruppen-, Gruppenmitgliedschafts-, Saison- und Saisonmitgliedschaftsdaten gelöscht: 1 Gruppe, 2 Gruppenzuordnungen, 1 Saisonwurzel und 2 Saisonmitgliedschaften. Organisations-, Athlet:innen- und Kaderdaten blieben unberührt. Danach wurde das endgültige Schema mit `pnpm exec convex dev --once --typecheck=enable` bereitgestellt (`Convex functions ready`).

Erste Gates für diesen Slice: Build, Lint, 13 Logiktests und 3 Browser-Tests bestanden. Die vorhandenen Browser-Tests decken Auth, Signaturlink und Kaderzeile ab, nicht den neuen Trainingsgruppenflow. Ein spezifischer browserbasierter Trainingsgruppen-CRUD-Test und visuelle Screenshots bei schmaler/mittlerer/großer Breite bleiben offen. Der vorher dokumentierte gemeinsame Kader-/UI-Hierarchie-Gate bleibt ebenfalls als offene visuelle Prüfung bestehen.

## Git- und Arbeitsstand

- Branch: `rebuild`
- Aktuelle dokumentierte Slice-Commits: `22c18f6` Kaderstatus-/Aktionshierarchie, `b33a382` Legacy→Convex-Crosswalk.
- Die letzten Rebuild-Slices wurden einzeln committed: `b6d7f59` Dashboard, `a0d22a2` freigegebene Dokumente, `6683d2d` optionale Brevo-Kopie, `c21c4de` Dateninventar, `a4c365e` Datenaufbewahrungskonzept.
- **Achtung beim Wiederaufnehmen:** `README.md` ist derzeit geändert, aber nicht committed. Die Änderung stammt aus einem parallelen Prozess. Nicht verwerfen und nicht in einen anderen Commit aufnehmen, bevor ihr Eigentümer bzw. Scope geklärt ist.
- Der Screenshot aus dem Chat liegt nicht als Repo-Datei vor; seine Befunde sind unten festgehalten.

## Kaderdetailtabelle: Umsetzung des offenen Gates

Der Screenshot zeigt, dass mehrere Status- und Aktionsmuster zusammenlaufen, ohne dass ihre Hierarchie auf den ersten Blick eindeutig ist:

- Die sechs Voraussetzungen erscheinen als grün/graue Icons. Tooltip und `aria-label` existieren, aber im normalen Blick fehlen sichtbare Statuswörter. Farbe und Iconwissen tragen zu viel Bedeutung.
- Athlet:innen- und Sorgeberechtigtenunterschrift werden ebenfalls primär durch zwei Icons und Farbe dargestellt. Der Zustand „noch keine Anfrage“ sowie die nicht erforderliche Guardian-Unterschrift bleiben visuell schwer unterscheidbar.
- „Angaben ergänzen“ und „Unterlagen öffnen“ sind sinnvolle Quicklinks, mischen sich aber direkt in die Statuszelle. Welche Aktion zu Stammdaten, Kaderunterlagen oder Dokumentvorgängen gehört, ist nicht klar genug.
- Rechts folgen ein ausgeschriebener PDF-Button und ein Icon-only-Button zum Erstellen eines Unterschriftslinks. Die zweite Aktion hat für sehende Nutzer:innen kein sichtbares Label. Ein Drei-Punkte-Menü und die vereinbarte Reihenfolge „Menü links, primäre Aktion ganz rechts“ fehlen.
- Conditional Actions verändern die Zeileninhalte und erschweren das Scannen/den Vergleich zwischen Athlet:innen.
- Im Code liegen die Muster in `apps/rebuild/src/features/squads/SquadsPage.tsx`: `RequirementStatusIcon`, Statusdarstellung für `signaturePackets`, konditionale Quicklinks sowie PDF-/Unterschriftsaktionen.

Die vorher bestätigte „beide Welten“-Lösung bleibt bestehen: kompakte Iconübersicht plus direkte Ergänzungsaktion. Die Icons bleiben; darunter wird die Vollständigkeit als sichtbarer Zähler ausgegeben. Signaturstatus zeigt zusätzlich kurze sichtbare Zustände. Der Signaturlink ist im Drei-Punkte-Menü, links neben der primären PDF-Aktion. Ergänzungslinks bleiben bei den Unterlagen.

Am 23.12.2026 wurde die Zeile in `apps/rebuild/src/features/squads/SquadMemberRow.tsx` extrahiert und mit einer eigenen Playwright-Fixture geprüft. Ein einzelner sichtbarer Button „Angaben ergänzen“ öffnet ein dynamisches Modal, das Stammdaten, Foto, passendes Altersklassen-Abzeichen und Gesundheitserklärung nur dann zeigt, wenn sie für Kaderjahr und Athlet:in fehlen. „Unterlagen öffnen“ und der separate Stammdatenlink wurden entfernt. Abzeichen- und Gesundheitsformulare speichern jeweils einzeln; bestehende Athleten-/Datei-/Convex-Use-Cases werden weiterverwendet. Der Test prüft sichtbare Statuswörter, Zähler, Aktionsreihenfolge, dynamische Modalabschnitte, Aktionen und schmale Viewportbreite. Die gemeinsame `RowActionsMenu`-Höhe wurde an die danebenliegende Aktion angeglichen. Lint, Build, 68 Logiktests und 3 Browser-Tests bestehen. Der von der Nutzerin geteilte Kader-Screenshot dient als visuelle Referenz. CUA bleibt nicht erreichbar (`browser access host is unavailable`); die weitere visuelle Prüfung der anderen Screens, die das gemeinsame Aktionsmenü verwenden, bleibt offen. Der Kader-Zeilenflow ist damit browserabgedeckt, der globale UI-Hierarchie-Gate nach der Shared-Component-Änderung noch nicht vollständig.

## Vor dem nächsten Produktslice: Kader-Gate

1. **Use-case-Integrität:** Anforderungen pro Kaderjahr, gültige Abzeichen, Gesundheitserklärung, Foto, Stammdaten und Unterschriften am Originalverhalten vergleichen. Mehrfachmitgliedschaften und bestehende Sammelaktionen erhalten.
2. **Lesbare Statussemantik:** Icons bleiben unterstützend. Offene/vollständige Voraussetzungen und Signaturzustand erhalten einen knappen sichtbaren Text; Farbe ist nie alleiniger Zustandsträger.
3. **Klare Entitätshierarchie:** Stammdaten ergänzen, Unterlagen einsehen, PDF laden und Signaturlink erzeugen visuell eindeutig den jeweiligen Aufgaben zuordnen.
4. **Listenaktionen:** Zeilen-Checkboxen nur mit den bestehenden Sammelaktionen verwenden. Einzelaktionen folgen dem gemeinsamen Pattern: Drei-Punkte-Menü links, gleich hohe Buttons, primäre Aktion außen rechts. Kein unbeschrifteter Icon-Button ohne ersichtliche Funktion.
5. **Streamline und Komponenten:** wiederverwendbare Table-/Status-/Row-Actions-Patterns nutzen; keinen neuen lokalen Layoutbau erfinden. Prüfen, ob bestehende Listen und Profile von einer gemeinsamen Komponente profitieren.
6. **Komfort und Accessibility:** Keyboard-Flow, Fokus, verständliche Namen/Tooltips, Touchziele, Screenreader-Status und fehlende Werte prüfen. Status nicht nur über Farben vermitteln.
7. **Responsive und visuelle Prüfung:** Kaderdetail bei schmaler, mittlerer und großer Breite prüfen. Tabellenkopf, Zeilenhöhen, Aktionen und Quicklinks müssen stabil ausgerichtet sein. Screenshots nach Änderungen an gemeinsamen Komponenten auch bei Athletenliste, Kaderliste, Athletenprofil, Organisation und Übersicht erneut ansehen.
8. **Qualitätsgates:** `pnpm --filter @lifesaving/rebuild lint`, `build`, `test:logic`, `test:browser`, Convex-CLI-Deploy und Logprüfung. Browsertests müssen neben Auth/Token mindestens den betroffenen Kaderflow sichtbar prüfen; die bisherigen zwei Browsertests prüfen diesen Screenshot nicht.

**Kein nächster Produkt- oder Migrationsslice, bis der Kaderflow im Browser ergänzt und visuell geprüft wurde.** Den Screenshot als Ausgangsreferenz verwenden.

## Produkt- und Migrationsstand

- `apps/rebuild` hat Convex Auth/Brevo, Organisationen, Athlet:innen und Kader, private Convex-Dateien, Startberechtigungs-PDFs, digitale Signatur/Review, freigegebene Dokumente im Athletenprofil und optionale signierte Mailkopien.
- Die Übersicht hat Geburtstags- und Abzeichenkacheln mit direkten Athletenlinks.
- Lint, TypeScript/Vite-Build, 13 Logiktests und zwei bestehende Browsertests waren im letzten Produktgate erfolgreich. Der lokale Convex-CLI-Deploy meldete `Convex functions ready`. Das beweist nicht, dass die Kaderdetailansicht den visuellen UX-Gate bestanden hat.
- `pnpm exec convex dev` lief am Pausenzeitpunkt als lokaler Dev-Prozess auf Port 3210 (Tool-Session 51862). Eine Woche später Zustand neu prüfen; bei Bedarf aus `apps/rebuild` neu starten. Playwrights Vite-Server auf Port 4174 war temporär und ist nach dem Test beendet.
- Die lesende Legacy-Inventur steht in `docs/REBUILD_DATA_MIGRATION_INVENTORY.md`; das Aufbewahrungskonzept in `docs/LEGACY_DATA_RETENTION_CONCEPT.md`. Quellen: 63 Organisationen, 171 Athlet:innen und 500 S3-Objekte (408.412.662 Bytes). 270 DB-Referenzen passen; 230 Objekte sind nicht über bekannte DB-Keyfelder referenziert, darunter 39 im `shop`-Präfix.
- Der feldweise Legacy→Convex-Crosswalk steht in `docs/REBUILD_MIGRATION_CROSSWALK.md`. Er definiert IDs, Plain Dates, Datei-Hashes, Auth-Abgleich und Roharchivierung. Das ist Mappingvorbereitung, kein Importfreigabe-Gate; ohne isolierte Quellkopie und Key-Inventar ist kein Dry Run möglich.
- Es gab keinen lokalen DB-Dump bzw. kein S3-Inventar als isolierte Staging-Kopie. Es ist kein Import gelaufen. Die vorhandenen `.env`-Datenbankzugänge nicht für einen Testimport in das genutzte lokale Convex verwenden.
- Nach bestandenem Kader-Gate folgt die isolierte Legacy-Datenkopie samt Crosswalk und Erhalt nicht modellierter Quelldaten, danach Dry Run. Siehe die aktualisierte Reihenfolge in `docs/REBUILD_MIGRATION_PLAN.md`.

## Arbeitsregeln beim Wiederaufnehmen

- Pro Slice auf `rebuild` committen; keine Sammelcommits über unabhängige Features.
- Vor jeder Umsetzung Scope und betroffene Use Cases festhalten; gegen Original und vorhandene Komponenten prüfen.
- Nach jeder gemeinsamen Komponentenänderung alle betroffenen Screens erneut prüfen.
- Lint, Build, Logik-/Edge-Tests und Browser-Automation gehören zu den Gates. Tests müssen den geänderten Screen tatsächlich abdecken; ein grüner, aber fachfremder Browsertest zählt nicht als visueller Nachweis.
- Kein Platzhaltertext, keine zusätzlichen Erklärungen ohne konkreten Nutzen, keine unnötigen Icons/Actions. **Streamline** bleibt das Leitwort.
- Wenn ein Altbereich fachlich unklar ist (u.a. Shop), keine UI bauen. Konzept dokumentieren und vorhandene Daten trotzdem erhalten.
