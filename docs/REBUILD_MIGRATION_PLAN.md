# Schritt-für-Schritt-Plan: Rebuild und Produktivwechsel

Dieser Plan setzt eine zweite Anwendung im selben Repository unter `apps/rebuild` voraus. Die vorläufige Zielarchitektur ist React + Vite als Frontend und Convex als Backend. Die aktuelle Anwendung bleibt zunächst im Repository und als Rückfallversion verfügbar. Ziel ist ein kontrollierter Wechsel mit überprüfter Übernahme der Daten und Dateien.

## Leitlinien

- Bestand und Neubau getrennt bauen und deployen. Ein eigener Vercel-Project-Eintrag für `apps/rebuild` hält Build-Einstellungen, Domains und Umgebungsvariablen getrennt.
- Rebuild zuerst gegen Convex-Staging und eine isolierte Kopie der Quelldaten betreiben. Keine Tests, Importläufe oder Migrationen gegen Produktion ausführen.
- Das bestehende Datenmodell und Datenverhalten sind Referenz, aber nicht automatisch das Zielmodell. Vor Implementierung fachliche Entscheidungen zu GLOBAL, Legacy-Training, Rollen und Archivierung schriftlich festhalten.
- Keine personenbezogenen Daten, Exporte, Dumps oder Secrets committen. Backups verschlüsselt und zugriffsbeschränkt außerhalb des Git-Repos lagern.
- Produktivwechsel erst nach erfolgreichem Probelauf, Abgleich und festgelegtem Rückfallverfahren.
- Arbeit in kleinen vertikalen Inkrementen: pro Iteration ein benutzbarer Use Case, eigene Preview und klare Abnahme. Keine monolithische „erst alles bauen, dann zeigen“-Phase.
- Jede Iteration soll sauberen, verständlichen und typisierten Code hinterlassen. Kein generischer Framework-/Abstraktionsbau ohne mindestens zwei echte Anwendungsfälle.
- **Streamline-Gate pro Iteration:** keine deaktivierten Zukunftsaktionen, Platzhalter-Screens, doppelten Labels oder erklärenden Texte ohne konkreten Nutzen. Jeder Screen zeigt nur verfügbare Aktionen und relevante Daten. Abstraktionen und Abhängigkeiten entstehen nur aus einem vorhandenen Use Case oder wiederholtem Code.
- **Komfort- und Accessibility-Gate:** Keyboardbedienung, sichtbarer Fokus, passende Radio-/Select-Auswahl, beschriftete Feldgruppen und mit Fehlern verknüpfte Meldungen bei jedem Formular prüfen. Bestehende schnelle Eingabewege wie die Datumseingabe DDMMYY/DDMMYYYY erhalten und ungültige Werte eindeutig zurückweisen.
- **UI-Hierarchie- und Layout-Gate:** Jede Seite macht durch Typografie, Reihenfolge, Abstand und Grenzen klar, zu welcher Entität Buttons und Inhalte gehören und wie Sections zueinander stehen. Seitenköpfe, Sections, Panels und Abstände über gemeinsame Layoutbausteine lösen, nicht pro Screen ad hoc stapeln. Buttons in einer Aktionsgruppe sind gleich hoch und ausgerichtet; die primäre Aktion steht ganz rechts, das Drei-Punkte-Menü links davon. Sekundäre Aktionen nur direkt zeigen, wenn sie regelmäßig gebraucht werden. Bei Änderungen an gemeinsamen Bausteinen alle betroffenen Screens erneut prüfen.
- **Listeninteraktions-Gate:** Zeilenklick öffnet das naheliegende Detailziel und bleibt per Tastatur klar bedienbar. Checkboxen und Aktionsleiste nur bei echten Sammelaktionen ergänzen; Radio nur für exklusive Einzelauswahl. Einzelaktionen gehören in ein Zeilenmenü, wenn sie nicht die primäre Zeilenaktion sind. Keine leeren Menüs oder Auswahlfelder.
- **Dashboard-Gate:** keine Demostatistiken, leeren Kacheln oder frei konfigurierbaren Layouts ohne konkreten Bedarf. Jede Kachel braucht echte Daten und eine nützliche Folgeaktion. Umgesetzt sind zwei kompakte Listen: Geburtstage in den nächsten 30 Tagen und Athlet:innen ohne gültiges Startberechtigungsabzeichen in relevanten Kadern. Die Kaderjahre reichen bis Ende Juni vom Vorjahr bis zum aktuellen Jahr und ab Juli vom aktuellen bis zum Folgejahr. Zeilen öffnen direkt das Athletenprofil.

## Stack- und Qualitätsleitplanken

**Mit Convex als Backend ist React + Vite wahrscheinlich der passendere Start als Next.js.** UI und Daten-/Businesslogik können dadurch einfach getrennt bleiben: Vite baut eine statische SPA; Convex übernimmt Queries, Mutations, Auth und Actions. Convex dokumentiert ausdrücklich statisches Hosting bei Vite und anderen Frontend-Frameworks sowie Branch-/Preview-Deployments. [Convex Custom Hosting](https://docs.convex.dev/production/hosting/custom), [Deployment Workflow](https://docs.convex.dev/understanding/workflow)

Next.js bleibt sinnvoll, wenn Landingpage/öffentliche Inhaltsseiten stark von SSR oder SEO profitieren, wenn serverseitiges Rendering gebraucht wird oder wenn wir bewusst einen Next-Server betreiben wollen. Das sollte ein konkreter Produktbedarf sein, kein Standardreflex. Die geschützte Organisationsanwendung selbst benötigt nicht automatisch Next.js-Serverrendering, wenn Convex die geschützten Datenzugriffe bereits kapselt.

Stackvorschlag für `apps/rebuild`:

- React + Vite + TypeScript auf zueinander abgestimmten, aktuell unterstützten Releases. Eine statische SPA auf Vercel (oder vergleichbarem Static Hosting) deployen; Convex Backend separat per Convex CLI/CI deployen.
- shadcn/ui als Standard für alle passenden Oberflächen: Navigation/Sidebar, Formulare, Tabellen, Dialoge, Bestätigungen, Menüs, Inputs und Feedback. Komponenten per offizieller CLI generieren, im `components/ui`-Layer halten und an das Designsystem anpassen. `Dialog` für Formulare/Details, `AlertDialog` für destruktive oder folgenreiche Aktionen und einen global gemounteten Sonner-Toaster für kurze Erfolgs-/Fehlermeldungen verwenden. Kein paralleles selbstgebautes Modal-/Toast-System einführen. Vor Projektstart die aktuelle shadcn React/Vite-Installation verwenden.
- Tailwind CSS in der Version, die vom gewählten shadcn-Setup unterstützt wird; Designentscheidungen über Tokens/Theme zentral halten.
- Zod für Form- und API-Grenzen. Für komplexe Formulare React Hook Form nur dort einsetzen, wo es den tatsächlichen Formzustand vereinfacht.
- Bestehendes Prisma-Schema und CockroachDB zunächst als Kompatibilitäts-Referenz evaluieren. DB-Zugriff über server-only Repository-/Service-Funktionen kapseln. Keine ORM-Migration während des UI-Grundgerüsts erzwingen; Entscheidung anhand Produktionsplattform, Transaktionen, Constraints und JSON-Feldbedarf treffen.
- UI-Datenzugriff: typisierte Convex Queries/Mutations und deren React Hooks für die interaktive App. Queries/Mutations bleiben deterministisch und greifen nicht direkt auf externe Dienste zu; HTTP, Mailversand, S3, PDF-Arbeit und andere Seiteneffekte in Actions kapseln. Node-spezifische Libraries nur in Node Actions einsetzen und früh in einem Spike prüfen. [Convex runtimes](https://docs.convex.dev/functions/runtimes), [Actions](https://docs.convex.dev/functions/actions)
- Convex File Storage als Ersatz für S3 prüfen: Passfotos, eingereichte Gesundheitserklärungen, PDF-Entwürfe und signierte Dokumente können über Storage-IDs an Convex-Dokumente gebunden und in Convex-Backups/Exports mitgesichert werden. Datei-Upload kann über kurzlebige Upload-URLs laufen. [Upload files](https://docs.convex.dev/file-storage/upload-files), [Export](https://docs.convex.dev/cli/reference/export)
- **Private Dokumente besonders behandeln:** Eine von `storage.getUrl()` zurückgegebene URL ist ein Bearer-Link; jeder, der die URL kennt, kann sie ohne App-Auth laden. Für Gesundheitsunterlagen und signierte Dokumente daher URL nicht dauerhaft in UI/DB offenlegen; Download-Endpunkt/HTTP Action muss die anfragende Identität und Organisationsberechtigung prüfen oder eine andere passende Zugriffslösung nutzen. [Serving files](https://docs.convex.dev/file-storage/serve-files)
- Für Tabellen/komplexe Interaktion etablierte Bibliotheken einsetzen, wenn ein konkreter Use Case besteht; ansonsten native Semantik plus shadcn-Komponenten. Abhängigkeit pro Use Case begründen.

### Datenplattform: vorläufige Empfehlung

**Convex ist eine ernsthafte und passende Option für den Neubau; die Entscheidung soll aber nach einem kleinen technischen Spike fallen.** Für eine kleine Produktgruppe mit React/Vite, vielen schmalen CRUD-Use-Cases und dem Wunsch nach reaktiver UI kann Convex die Entwicklung deutlich vereinfachen. Convex Auth ist aktuell als Auth-Lösung für neue Convex-Projekte empfohlen und unterstützt React-SPAs sowie Next.js; die Dokumentation nennt fehlende Enterprise-Funktionen wie SAML/SCIM als Grund, ggf. externes Auth zu wählen. [Convex Auth](https://docs.convex.dev/auth/convex-auth)

Die Sorge vor Schemaänderungen ist kein alleiniger Grund, Convex auszuschließen: Convex dokumentiert einen Migrations-Component für Online-Datenmigrationen. Schemaänderungen bleiben trotzdem echte Deployments, die bei vorhandenen Daten geplant und getestet werden müssen. [Convex migrations](https://docs.convex.dev/database/writing-data)

CockroachDB bleibt die risikoärmere Wahl, falls relationale Constraints und die bestehende Datenstruktur wichtiger sind als die Convex-Entwicklungsintegration. Prisma unterstützt CockroachDB samt Introspection und Migrate; die fehlende Prisma-Migrationshistorie des bestehenden Repos bedeutet jedoch, dass für die aktuelle Produktionsdatenbank zunächst ein geprüfter Baseline-/Restore-Weg hergestellt werden muss. [Prisma + CockroachDB](https://www.prisma.io/docs/v7/prisma-orm/add-to-existing-project/cockroachdb)

**Mein Vorschlag:** Neubau nicht automatisch an die bestehende Cockroach-Struktur binden. In Iteration 1–2 eine Convex-Spike-Branch mit Organisation, Membership, Athlete, einer Athletenliste, Detail/Edit und serverseitiger Membershipprüfung bauen. Parallel einen einmaligen Import einer anonymisierten Kopie dieses Teilbestands und eine Export/Restore-Probe durchführen. Dann entscheiden:

| Kriterium | Convex | CockroachDB + Prisma |
|---|---|---|
| Schnell sichtbare CRUD-Slices | Sehr passend: typisierte Queries/Mutations und reaktive Updates aus einer Plattform | Gut machbar, aber API-/Cache-/Invalidierungskonzept muss separat gestaltet werden |
| Relationale Modellierung | Dokumentmodell; Beziehungen und referenzielle Integrität werden stärker in Funktionen/Validierung abgesichert | Passt direkt zu Organisation, Membership, Athlet, Kader und historischen Beziehungen |
| Auth | Convex Auth integriert; bestehende Accounts/Provider und aktive Sessions müssen dennoch migriert/neu verifiziert werden | Bestehende Auth.js-/Prisma-Integration kann weitergenutzt werden |
| Schemaentwicklung | Code-Schema plus gezielte Online-Datenmigrationen; kein Grund, Felder/Backfills ungeprüft live zu ändern | Prisma-Schema und SQL-Migrationshistorie; Baseline für vorhandene DB muss zuerst sauber gesetzt werden |
| Anbieterwechsel | Export ist möglich, aber Daten müssen aus Dokumenten/IDs/Storage in ein neues relationales Modell übersetzt werden | SQL-/relationale Portabilität ist direkter |
| Dateien | Convex Storage kann Daten und Dateien gemeinsam exportieren; S3-Objekte müssen zu Storage-IDs migriert werden und sensible Downloadpfade brauchen Auth-Prüfung | S3 kann unverändert bleiben |

Spike-Abnahmekriterien: eine vorhandene Organisation mit Memberships und Athleten importieren; tenant-isolierte Listen/Details/Edits; einen Schema-Backfill und anschließenden Export/Import in eine frische Staging-Deploymentprobe durchführen; Account-Login für Google/GitHub/E-Mail in einer nichtproduktiven Umgebung prüfen; Runtime-/Build-Erfahrung und dokumentierte Betriebs-/Datenexportschritte vergleichen. Keine produktiven Daten, Auth-Secrets oder produktive Accounts in den Spike übernehmen.

Wenn dieser Spike einfach und reproduzierbar gelingt, wäre meine Tendenz für dieses Projekt **React + Vite + Convex für den Rebuild**: die gewünschte schnelle Iteration, integrierte Auth und weniger eigene API-/Cache-Infrastruktur wiegen hier wahrscheinlich stärker als das Festhalten am bestehenden ORM. Die finale Entscheidung bleibt ein expliziter Gate-Punkt vor Datenmigration. Convex sollte nicht mit einer Dual-Write-Phase auf die Produktivdatenbank gekoppelt werden.

Gestaltungsrichtung: die vorhandene Oberfläche als Informations-/Navigationsreferenz nutzen, optisch aber mit eigener, konsistenter Neobrutalism-Richtung weiterentwickeln (klare Flächen, kräftige Konturen, prägnante Typografie, bewusst gesetzte Akzentfarben, gute Lesbarkeit). Vor großen UI-Schnitten einmal ein kleines visuelles Fundament mit Farb-/Typografietokens, Abständen, Fokuszuständen und Beispielkomponenten abnehmen. „Neobrutalism“ darf nicht Lesbarkeit, Tastaturbedienung oder mobile Tabellen-/Formularbedienung beeinträchtigen.

Codequalitätsregeln:

- Feature-Code nach Fachbereich und Use Case organisieren, z. B. `features/athletes/list`, `features/athletes/details`, `features/squads`; gemeinsame Bausteine erst nach wiederholtem Bedarf in `components/ui`/`components/shared` ziehen.
- Frontend und Convex-Backend klar trennen. Datenzugriff nur über typisierte Convex-Funktionen. Organisation und Berechtigung aus verifizierter Identität ableiten und in jeder Query/Mutation am Datensatz prüfen; UI-Ausblendung zählt nicht als Zugriffsschutz.
- Klare Namen, kleine Module und explizite Domain-Typen. Kein `any`, keine riesigen Komponenten, keine versteckten globalen Zustände, keine API-Wrapper ohne Nutzen.
- Jede Iteration beendet einen Use Case inklusive Loading-, Empty-, Error- und Success-Zuständen, responsiver Darstellung und Berechtigungsprüfung.
- Tests/Checks passend zum Slice: Domainlogik und Migrationen automatisiert prüfen; für UI kritische User-Flows abnehmen. Keine kosmetische Testmenge ohne Risikobezug.

## Phase 0 — Bestand einfrieren und Verantwortlichkeiten festlegen

1. `main` als aktuellen Referenzstand markieren; der Feature-Branch für Trainingsplanung ist bereits gemergt. Vor dem Rebuild keine unangekündigten Änderungen an produktiven Tabellen oder Buckets.
2. Verantwortliche für Anwendung, Quelldatenbank, Quell-S3 bzw. Convex Storage, Domain/DNS, E-Mail und fachliche Abnahme bestimmen.
3. Fachliche Prioritäten in drei Listen sortieren: muss am Umschalttag funktionieren, kann nachgeliefert werden, wird bewusst eingestellt. Den Funktionskatalog in `docs/REBUILD_SPEC.md` dafür verwenden.
4. Explizit entscheiden:
   - Gibt es persönliche Organisationen weiterhin? Wie werden Organisationswechsel und Memberships modelliert?
   - Was ersetzt `Discipline.global`? Soll es kuratierte globale Datensätze, Kopien je Organisation oder gar nichts mehr geben?
   - Werden alte TrainingSession/TrainingSeries/Attendance-Daten lesbar erhalten, konvertiert oder archiviert? Trainingsplan-JSON-Snapshots müssen separat erhalten bleiben.
   - Bleiben PDF-Vorlagen, Upload-Link, Signaturpaket und Review-Ablauf fachlich gleich?
5. Abnahmekriterien festhalten, zum Beispiel Mandantentrennung, vollständige Daten-/Dateizahlen, Kernflows, E-Mail, PDFs und Rückfallfähigkeit.

**Ergebnis/Gate:** Abgenommener Umfang, Verantwortliche und Kriterien. Noch keine Produktivdaten verändert.

## Phase 1 — Produktionsinventar und Sicherung

1. Sicherstellen, welche Datenbank tatsächlich von Produktion verwendet wird. Repo-Backups heißen teils PlanetScale, während das aktuelle Prisma-Schema CockroachDB angibt. Backup-Dateiname ist kein Beleg für die produktive Plattform.
2. Read-only Inventar der produktiven Datenbank erstellen: Tabellen, tatsächliche Spalten/Constraints/Indizes, Zeilenzahlen und Zeitstempel des letzten Datensatzes. Counts je Organisation und fachlichem Modell erfassen, ohne PII in Reports zu kopieren.
3. Datenbank exportieren und Restore in eine isolierte Staging-Instanz ausführen. Restore gilt erst nach erfolgreicher Stichprobenprüfung und Summenabgleich als Backup.
4. Object Storage inventarisieren: Bucket/Prefixe, Objektanzahl und Gesamtgröße nach Kategorie, Metadaten/Content-Type, Objektkeys, verwaiste Objekte. DB-Keys und Storage-Objekte abgleichen.
5. Auth-Provider, E-Mail-Absender, Cron/Jobs, Domain, Vercel-Projekte, Redirects, Callback URLs und Umgebungsvariablen inventarisieren. Nur Namen/Zweck dokumentieren, niemals Secretwerte.
6. Staging-Kopie personenbezogen schützen oder anonymisieren. Zugriffe und Aufbewahrungsfrist festlegen.

**Ergebnis/Gate:** Wiederherstellbare DB-/Datei-Sicherung und bestätigtes Ist-Inventar. Solange Zielplattform oder produktiver Datenstand unklar ist, keine Migration spezifizieren.

## Phase 2 — Zielarchitektur und Datenmapping

1. `apps/rebuild` mit eigener `package.json`, Lockfile-Strategie, Vite-App und Convex-Ordner anlegen. Nicht gleichzeitig die Root-App umorganisieren.
2. Gemeinsame Pakete erst extrahieren, wenn der unabhängige Build läuft. Keine Imports aus `src/` der alten App als versteckte Laufzeitabhängigkeit verwenden.
3. In Vercel ein zweites Projekt aus demselben Repo einrichten, Root Directory `apps/rebuild`; Production Branch zunächst ein Rebuild-Branch/Preview-Kontext. Convex Preview-Deployments pro Branch mit Vercel Preview verbinden; eigene Preview-Domain verwenden.
4. Separate Umgebungen für lokal, Preview/Staging und Produktion definieren. Preview bekommt ausschließlich Convex Preview Deployment und Staging-Daten. Produktions-Credentials nur in Vercel/Convex Secrets.
5. Ziel-Datenmodell samt Tenant-Grenzen, Constraints, Lösch-/Archivregeln, Zeit- und Zeitzonenformaten, Statusautomaten und JSON-Schemata festlegen.
6. Mappingtabelle pro Quellmodell anlegen: Quelle → Ziel, Transformationsregel, Null-/Duplikatbehandlung, erwartete Anzahl, Prüfsumme/Prüfmethode, Fehlerablage. Jede Quelle muss als migriert, bewusst verworfen oder manuell aufzulösen markiert werden.
7. Mapping explizit für TrainingPlanningProject-Snapshots, historische Trainingsdaten, globale Disziplinen, Einladungen/Token, Signatur-Audit, Dokument-Hashes und Charts ergänzen.
8. IDs wenn möglich erhalten. Falls neue IDs nötig sind, persistente Crosswalk-Tabelle `source_type, source_id, target_id` führen, damit Beziehungen und Storage-Key-Zuordnungen reproduzierbar bleiben.

**Ergebnis/Gate:** Reviewbares Schema, Zuordnung und Migrationsdesign; keine ungeklärte kritische Tabelle oder Datei.

## Phase 3 — Produkt in kleinen Iterationen aufbauen

Jede Iteration ist ein kleiner, reviewbarer PR mit nur einem gekapselten Use Case oder einem klaren Teil davon. Jede Preview zeigt sofort ein sichtbares Ergebnis. Die Liste unten ist bewusst kleinteilig; bei Bedarf kann ein Eintrag weiter zerlegt werden, aber nicht mit anderen Features zu einem Big Bang bündeln.

**Aktueller Rebuild-Stand:** `apps/rebuild` enthält Convex Auth mit Brevo-Mailversand, Organisations-/Athleten-/Kader-CRUD sowie private Convex-Dateiablage. Startberechtigungs-PDFs funktionieren einzeln und gesammelt mit Foto und vorhandener Gesundheitsdeklaration. Digitale Kaderpakete können mit gehashtem 14-Tage-Token veröffentlicht, von Athlet:in und falls erforderlich Sorgeberechtigten unterschrieben und durch Organisationsadmins geprüft, freigegeben oder abgelehnt werden. Signierte PDFs werden unveränderlich gespeichert; Tokens und Statusänderungen werden auditiert. Private Dokumentabrufe laufen über authentifizierte HTTP-Action-Routen mit Membership-Prüfung; freigegebene Startberechtigungen und Gesundheitsdeklarationen sind zusätzlich im Athletenprofil abrufbar. Die signierende Person kann optional beide PDFs über Brevo an eine eingegebene Adresse senden; ein Mailfehler ändert den gespeicherten Signaturstatus nicht. Die verbleibenden Plattform-Gates sind Legacy-Datenimport, Export/Restore-Probe und Stagingbetrieb.

**Nächster priorisierter Slice:** isolierte Legacy-Datenkopie und Crosswalk für alle Quelltabellen und S3-Objekte. Die aktuelle Inventur liegt in [REBUILD_DATA_MIGRATION_INVENTORY.md](REBUILD_DATA_MIGRATION_INVENTORY.md), die Feldzuordnung und Importregeln in [REBUILD_MIGRATION_CROSSWALK.md](REBUILD_MIGRATION_CROSSWALK.md), die Aufbewahrung für noch nicht modellierte Bereiche in [LEGACY_DATA_RETENTION_CONCEPT.md](LEGACY_DATA_RETENTION_CONCEPT.md). Erst nach Staging-Kopie und festgelegtem Archivpfad folgt der wiederholbare Dry Run. Kein Import in das genutzte lokale Convex-Deployment.

**Aktueller UX-Gate-Hold (23.12.2026):** Der Screenshot der Kaderdetailtabelle zeigt, dass die bestehenden Listen- und UI-Hierarchie-Gates dort noch nicht visuell bestanden sind. Vor dem nächsten Produktslice muss die Kaderdetailansicht überarbeitet und auf schmalen, mittleren und großen Ansichten erneut geprüft werden. Der Befund und die konkreten Kriterien stehen in [REBUILD_CHECKPOINT_2026-12-23.md](REBUILD_CHECKPOINT_2026-12-23.md). Dashboard-/Mail-/Dokumentprüfungen ersetzen dieses Gate nicht.

### Iterationsfolge

CRUD-Prüfung gehört von Anfang an zur Planung jedes veränderbaren Datentyps: Create, Read, Update und Delete werden als zusammenhängender Lebenszyklus mitgedacht. Ein Slice muss nicht alle vier Operationen auf einmal liefern, aber Bearbeiten und Löschen dürfen nicht aus dem Modell oder der UX herausfallen. Wenn eine Operation fachlich nicht sinnvoll ist (zum Beispiel hartes Löschen bei archivierten Athlet:innen), wird die passende Alternative samt Abnahmekriterium dokumentiert.

Die Tabelle ist keine pauschale Freigabe zur Umsetzung. Bereiche ohne bestätigten Nutzen oder mit ungelöstem Bedienkonzept bleiben Konzept-/Entscheidungspunkte, bis sie fachlich bestätigt sind.

| Slice | Sichtbares Ergebnis und Scope | Abnahme |
|---|---|---|
| 1. App-Skelett | `apps/rebuild`, React + Vite, Convex dev deployment, Theme, Typografie, Seitenlayout, CI/Preview-Build und shadcn Setup | Preview läuft; leere responsive Shell; keine Abhängigkeit auf Runtime-Code der Alt-App |
| 2. UI-Grundsystem | Nav, Breadcrumbs, Button, Input, Select, Dialog, Toast, Card, Table-Grundform, Loading/Empty/Error-Bausteine | Eine Showcase-Seite belegt Zustände und Tastaturbedienung; Designrichtung abgestimmt |
| 3. Öffentliche Landingpage | Neue Landingpage mit Produktpositionierung, Einstieg/Login und responsive Gestaltung | Haupt-CTA funktioniert; kein geschützter Datenzugriff; mobile und Desktopansicht abgenommen |
| 4. Authentifizierung | Login, Sessionzustand, abgelaufene/fehlende Session und Logout | Nutzer kann anmelden/abmelden; geschützte Route leitet kontrolliert weiter |
| 5. Organisationsstart | Ohne Organisation starten; Organisation mit Landesverband, Bezirk und Gliederung anlegen und Owner-Membership setzen | alle DLRG-Angaben validiert und zentral modelliert; neue Organisation wird aktiv; leere Organisationsliste funktioniert |
| 6. Athletenliste und Erstanlage | Aktive Athlet:innen der aktiven Organisation anzeigen, suchen und minimal anlegen | keine organisationsfremden oder archivierten Datensätze; Erstanlage erscheint in der Liste |
| 7. Athletendetails: Lesen | `/athletes/[id]`: Stammdaten und klar getrennte Abschnitte für Kontakte, Abzeichen, Leistungen, Dokumente | fremde/unbekannte ID liefert sicheren Not-found; mobile Profilansicht nutzbar |
| 8. Athlet bearbeiten | Name, Geburtsdatum, Geschlecht, Adresse und Eintrittsdatum in der Stammdatenansicht ändern | Speichern/Abbrechen, Validierungsfehler und organisationsgebundene Änderungen funktionieren; leere Adresse bleibt leer |
| 9. Athleten archivieren | Archivieren/Wiederherstellen und Bestätigung | Standardliste schließt archivierte aus; Einschluss ist explizit |
| 10. Kontakte | Kontakte lesen, anlegen, bearbeiten und löschen mit Telefon/E-Mail | Kontakte bleiben dem Athleten und Tenant zugeordnet; leere und mehrere Kontakte funktionieren; Bearbeiten/Löschen sind aus Liste und Detail eindeutig erreichbar |
| 11. Passfoto | JPEG/PNG bis 5 MB wählen, im Profil anzeigen, ersetzen und löschen; im Druckweg einbetten | Demo nutzt Blob-URLs; Convex speichert Datei-IDs und liefert Foto nach Organisationsprüfung über authentifizierten HTTP-Abruf aus; keine dauerhafte öffentliche URL |
| 12. Leistungen | Leistungs-Liste und CRUD für Einträge mit Disziplin | Reihenfolge/Einheiten stimmen; Tenant-/Disziplinrechte stimmen; Bearbeiten und Löschen sind erreichbar |
| 13. Abzeichen und Prüfer | Abzeichen und organisationsbezogene Prüfer anzeigen, anlegen, bearbeiten und löschen | DRSA-Pflichtfelder (Prüfer, Prüfungsort) korrekt; Abzeichen-Historie am Athleten sichtbar; Prüferreferenzen beim Bearbeiten/Löschen sicher behandelt |
| 14. Kaderliste | `/squads`: nach Jahr geordnete Kaderliste und Kader anlegen | leere/volle Liste und Fehlerzustände; Kader gehört aktiver Organisation |
| 15. Kaderkonzept | [Bestätigtes Konzept für Athlet:innenzuordnung und Kaderlebenszyklus](KADER_UX_KONZEPT.md); bisherige Bedienung nicht ungeprüft übernehmen | Mehrfachmitgliedschaft auch innerhalb desselben Jahres; UX und CRUD-Lebenszyklus in kleinen Slices prüfen |
| 16. Kaderdetails und Mitgliedschaften | `/squads/[id]`: Mitglieder zuordnen/entfernen, Abzeichen-, Adress- und Eintrittsdaten je Wettkampfjahr prüfen und fehlende Stammdaten direkt vervollständigen | nur Athlet:innen derselben Organisation; Mehrfachmitgliedschaften; Abzeichenalter und Altersklasse werden zum 31.12. des Kaderjahres korrekt berechnet; fehlende Geburtsdaten/Abzeichen und unvollständige Adresse/Eintrittsdaten sind klar benannt und über das bestehende Athletenformular bearbeitbar |
| 17. Kader verwalten | Kader vollständig lesen, anlegen, bearbeiten und löschen | Löschbestätigung und klare Folge; keine stillen Fremdbeziehungen |
| 18. Trainingsgruppen und Trainingsplanung | [Konzept für integrierte Gruppen-/Saisonplanung](TRAINING_GROUPS_AND_PLANNING_CONCEPT.md): Jahresgruppen mit Mehrfachzuordnung, Saison als eigene Planungswurzel; nächste Slices bauen Makro → Meso → Mikro/Planwoche → Trainingsplan | Gruppen-CRUD und Jahresübernahme umgesetzt; Planning-Knoten einzeln validieren; keine Legacy-Planung automatisch umdeuten |
| 19. Trainingsplanung: Laden/Speichern | Vorhaben öffnen, bearbeiten, speichern, Revision-/Konfliktzustand | Snapshot-Rundlauf erhält Plan-JSON; konkurrierendes Update wird sichtbar abgewiesen |
| 20. Trainingsplanung: Teilfeatures | Import/Export, Kalender, Makro-/Wochenansichten und Druck einzeln als Folge-Slices | pro Slice Referenzbeispiele und stabile JSON-Kompatibilität |
| 21. Upload/Review | Öffentlicher Upload, Admin-Zuordnung und Prüfung | Slug-Ablauf, private Datei, Zuordnung und Fehlerfälle funktionieren |
| 22. Startberechtigung/Signatur | **Umgesetzt:** Einzel- und Sammel-PDF, private Foto-/Gesundheitsdateien, signiertes Paket mit 14-Tage-Link, Athlet:in-/Guardian-Unterschrift, Gesundheitsangabe, Review und final gespeicherte PDFs. **Folgeslices:** optionale Kopie per Brevo und freigegebene Dokumente am Athletenprofil | Einzel-/Sammeldruck nutzt Kaderjahr, Gliederungsdaten, Abzeichen und gültige Gesundheitserklärung; fehlende Kernangaben blockieren mit konkreter Rückmeldung. Tokens werden gehasht, ablaufend und einmalig genutzt; Signaturen, Hashes und Reviewaktionen sind gespeichert; Coach-Rolle kann nicht freigeben; öffentliche Entwürfe und finale Dokumente werden nur über gültigen Token bzw. Organisationsmembership gelesen |
| 23. Analytics/öffentliche Inhalte | Konzept-/Entscheidungspunkt für Diagramme, Kari-Seite/Quiz und ergänzende Seiten | Fachliche Priorität bestätigt, bevor Implementierung eingeplant wird |

Die Reihenfolge priorisiert einen schnellen sichtbaren Anfang: Shell und Landing, danach Athletenliste/Profil/Änderungen, dann Kader. Innerhalb des Athletenbereichs bedeutet „fertig“ nicht, dass alle Athleten-Features in einem PR landen: Liste, Profilansicht, Stammdaten-Edit, Archivierung, Kontakte, Foto, Leistungen und Abzeichen sind separate Slices.

Organisations-Einladungen werden nach Einrichtung von Auth und persistiertem Datenzugriff umgesetzt. Der Slice umfasst Erstellen, Ablauf, Widerruf und Annahme mit organisationsgebundener Membership; vorher gäbe es keinen echten Einladungstoken oder zweiten Nutzerflow.

### Arbeitsweise je Slice

1. Einen Use Case aus der Tabelle auswählen und in 3–8 kleine technische Aufgaben zerlegen.
2. Vor dem Code kurz Akzeptanzkriterien und betroffene Daten-/Berechtigungsgrenze notieren.
3. Kleinsten echten vertikalen Pfad bauen: sichtbare UI → validierter serverseitiger Use Case → Persistenz/Antwort → Erfolgs- und Fehlerdarstellung.
4. Preview deployen und den konkreten Flow abnehmen. Offene Nacharbeiten als eigenes Slice planen, nicht den Scope währenddessen beliebig erweitern.
5. PR klein halten, Review und erforderliche Checks abschließen, dann in den Rebuild-Branch integrieren.
6. Erst danach den nächsten Slice beginnen. Datenmigration wird zunächst nur mit Staging-Daten entwickelt.

Nicht jeder Slice braucht eine neue Tabelle oder ein neues Package. Schemaänderung nur dann, wenn der konkrete Use Case sie benötigt. Wenn ein Slice von einer ungeklärten fachlichen Entscheidung blockiert ist, mit neutralem UI-/Read-only-Slice weiterarbeiten und die Entscheidung separat klären.

**Ergebnis/Gate:** Jeder priorisierte Flow ist auf Preview gegen Staging verwendbar; Zugriffstests zeigen keine organisationsfremden Daten. Jede Iteration bleibt einzeln review- und notfalls rücksetzbar.

## Phase 4 — Reproduzierbare Migration bauen

1. Migration als versioniertes, idempotentes Skript/CLI unter `apps/rebuild` oder `scripts/migration/` erstellen, nicht als ad-hoc SQL im Produktionskonsole.
2. Eingabeversion und Zielversion prüfen; beim falschen Ziel sofort abbrechen. Standardmodus ist Dry Run mit Counts, Konflikten und geplanten Änderungen.
3. Vollständigen Lauf aus einem konsistenten DB-Export ausführen. Objektkopie muss ebenfalls wiederholbar sein: Quelle, Zielkey, Größe, Content-Type und SHA-256 protokollieren.
4. Migration in Batches mit Checkpoints und Fehlerbericht verarbeiten. Keine stillen Drops; nicht auflösbare Datensätze in Quarantänebericht samt Quell-ID ablegen.
5. Quell-IDs und Quellwerte für Audit/Wiederholung aufbewahren. Secretwerte und Dokumentinhalte nicht in Logs schreiben.
6. Vorher-/Nachher-Abgleiche implementieren: Counts, Beziehungsintegrität, Organisation-Summen, Dokument-Hash/Objektprüfung, Trainings-Snapshot-Parse, orphan counts und Stichproben.
7. Migrationslauf zweimal auf frischer Staging-Kopie durchführen und nachweisen, dass das Ergebnis gleich ist und kein doppelter Datensatz entsteht.

**Ergebnis/Gate:** Zwei erfolgreiche, reproduzierbare Vollmigrationen mit dokumentierter Abweichungsliste und fachlicher Freigabe.

## Phase 5 — Staging-Abnahme und Betriebsprobe

1. Restore einer aktuellen Produktionskopie in Staging; Quelldateien in Convex-Staging kopieren, keine produktiven URLs/Secrets verwenden.
2. Migration ausführen und alle Summen sowie Datei-Hashes prüfen. Stichproben über Athlet → Kontakte/Leistungen/Abzeichen → Gruppe/Planung → Kader → signierte Dokumente nachvollziehen.
3. End-to-end-Flows mindestens für Login, Wechsel der Organisation, Rollen, Upload, Dokumentzuordnung, Kader, Signatur, Review, PDF-Export, Planimport/-export und Mobilansicht abnehmen.
4. Rollen als OWNER, ADMIN und COACH plus öffentliche anonyme Upload-/Signatur-Token prüfen. Organisationsübergreifende IDs gezielt testen.
5. E-Mail in Staging nur an kontrollierte Empfänger senden. Ablauf/Erneuern von Tokens und Fehlerfälle testen.
6. Last, Logs, Alarmierung, Backup/Restore und Vercel Build/Deployment-Protokoll prüfen.
7. Fehlerliste schließen oder fachlich akzeptierte Abweichungen mit Owner und Follow-up dokumentieren.

**Ergebnis/Gate:** Fachliche und technische Abnahme mit schriftlichem Go/No-Go.

## Phase 6 — Cutover vorbereiten

1. Umschaltverfahren wählen:
   - **Empfohlen bei einem kleinen System:** kurzes Schreibfenster, Schreiben in alter App pausieren, finalen Delta-/Vollimport ausführen und danach neue App freischalten.
   - **Online-Migration:** nur wenn Downtime wirklich nicht akzeptabel ist. Dafür CDC/Outbox oder belastbare Dual-Write-Synchronisierung inklusive Konfliktbehandlung bauen und über mehrere Proben nachweisen. Einfach zwei Apps gleichzeitig dieselbe DB beschreiben lassen ist keine Migration.
2. Cutover-Runbook mit Uhrzeiten, Verantwortlichen, Kommandos, erwarteten Laufzeiten, Prüfsummen, Kommunikation, Stop-Kriterien und Rückfallentscheidung erstellen.
3. Letzte vollständige Sicherung und Restore-Check vor dem Wartungsfenster; DB und Storage müssen zeitlich konsistent eingefroren werden.
4. DNS/Domain, OAuth-Callback, E-Mail-Absender, öffentliche Upload- und Signaturlinks sowie Weiterleitungen vorbereiten.
5. Sicherstellen, dass alte App im Rollback lesend/auf alter Datenbank weiterlaufen kann. Verhindern, dass alte App nach erfolgter Zielmigration ungeprüft in neue Daten zurückschreibt.

**Ergebnis/Gate:** Cutover-Probe auf einer frischen Kopie mit gemessener Dauer und erfolgreich getesteter Rückkehr.

## Phase 7 — Produktivmigration und Umschaltung

1. Wartungsmodus/Schreibstopp aktivieren und sichtbar kommunizieren. Hintergrundjobs und Upload-Eingänge ebenfalls anhalten oder kontrolliert puffern.
2. Finales Backup von Datenbank und Objektstorage erstellen; Version/Zeitraum protokollieren.
3. Migration mit festem Quellstand ausführen. Counts, Referenzen, Datei-Hashes und Fehlerbericht nach Runbook prüfen.
4. Smoke-Checks mit ausgewählten freigegebenen Konten durchführen: Login, Organisation, Athletenprofil, Leistung, Planungssnapshot, Kader, Dokumentabruf und öffentliche Testsignatur falls freigegeben.
5. Bei Abweichung über Stop-Kriterien nicht umschalten; Schreibstopp halten und zurückrollen oder Fehler beheben.
6. Neue Vercel-Version auf Produktionsdomain schalten. Redirects/Callback URLs und Formular-/Signaturlinks prüfen.
7. Alte App und alte Datenbank zunächst unverändert und schreibgeschützt als Rückfallreferenz halten. Keine Löschung/Abschaltung in derselben Aktion.

## Phase 8 — Beobachtung und Abschluss

1. Engmaschig Logs, Fehlerquote, Login, E-Mail, Convex Storage, PDF-Erzeugung, Uploads und Support-Rückmeldungen überwachen.
2. Datenintegrität nach 24 Stunden und nach einer Woche erneut prüfen; insbesondere neue Uploads, signierte Dokumente, Planrevisionen und Zuordnungen.
3. Rückfallfenster erst schließen, wenn fachliche Nutzung und Datenprüfung stabil sind. Danach Aufbewahrung/Archivierung der Altanwendung und Backups nach festgelegter Frist planen.
4. Migrationsergebnisse, Abweichungen und endgültige Architektur in `docs/` aktualisieren.

## Rückfallplan: zwingende Grenze

Vor dem ersten produktiven Schreibzugriff auf das neue System ist Rollback einfach: Domain zurück auf alte App und alte DB. Sobald Nutzer in der neuen App schreiben, darf man nicht nur die Domain zurückschalten, wenn alte App und neue App unterschiedliche Datenmodelle oder getrennte Datenbanken haben. Dann entweder Schreibzugriffe stoppen und gezielte Rückmigration durchführen oder die neue App mit korrigiertem Release weiterbetreiben. Diese Entscheidung und der Punkt, ab dem kein einfacher Rollback mehr möglich ist, müssen vor Cutover sichtbar dokumentiert sein.

Bei gemeinsamem Datenbankbestand gilt das gleiche Prinzip für destruktive Schemaänderungen. Erst additive, rückwärtskompatible Änderungen deployen; Leser/Schreiber umstellen; Daten verifizieren; Spalten/Tabellen erst in späterem separaten Schritt entfernen.

## Noch zu klärende produktive Fakten

Diese Punkte sind nicht aus Repository/Schema sicher ableitbar und blockieren einen seriösen Ausführungsplan, nicht aber die Vorbereitung:

- Aktive Datenbankplattform und tatsächliches Produktionsschema.
- Produktions-Zeilenanzahlen, Datenqualität und letzter Schreibzeitpunkt.
- Bucket(s), Objektzahlen, Größen, ACL-/Lifecycle-Regeln und Datei-Referenzen.
- Auth-Provider, Domain/DNS, Vercel-Projekte, Background-Jobs und Mailer-Konfiguration.
- Erlaubte Downtime und ob Änderungen während des Umschaltens gepuffert werden können.
- Welche Legacy-/GLOBAL-Funktionen tatsächlich genutzt werden und welche eingestellt werden dürfen.

Diese Werte nur in einem zugriffsbeschränkten Betriebsinventar hinterlegen; keine Secretwerte in dieses Dokument eintragen.

## Definition of Done

- Umfang und bewusste Produktänderungen bestätigt.
- Quell-/Zielmapping vollständig und reproduzierbar.
- DB und Objekte gesichert, Restore demonstriert.
- Zweimaliger Staging-Migrationslauf mit Counts/Hashes ohne ungeklärte kritische Differenzen.
- Kernflows und Rollen-/Tenantgrenzen abgenommen.
- Cutover auf Kopie innerhalb des vereinbarten Wartungsfensters erfolgreich geprobt.
- Stop-Kriterien, Verantwortliche und Rückfallablauf für Produktion bekannt.
- Alte Anwendung und Quelldaten bleiben bis zum Ende des vereinbarten Rückfallfensters erhalten.
