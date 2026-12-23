# Rebuild-Spezifikation: lifesaving.team

**Zweck:** Diese Datei beschreibt den aktuell implementierten Produktumfang als Grundlage für eine Neuentwicklung. Sie wurde aus dem Quellcode, dem Prisma-Schema und den vorhandenen Projektunterlagen abgeleitet (Stand: 22.12.2026). Sie beschreibt den Codebestand, nicht zwingend den produktiven Zustand oder die tatsächliche Nutzung.

## 1. Produktbild

Webanwendung für DLRG-Rettungssportgruppen. Kernbereiche sind Athletenstammdaten, Leistungen und Abzeichen, Trainingsgruppen samt neuer Trainingsplanung, Wettkampf-Kader, Startberechtigungen und zugehörige Gesundheitsdokumente. Nutzer arbeiten innerhalb einer aktiven Organisation. Es gibt öffentliche Token-Flows für Dokument-Upload und Unterschrift sowie eine öffentliche Kari-Lernseite.

Die fachlichen Daten liegen in CockroachDB (Prisma `relationMode = "prisma"`), Dateien in S3-kompatiblem Object Storage. Die Webanwendung verwendet Next.js (App Router und Pages Router parallel), React, tRPC, Zod und NextAuth. Persistierte und nicht persistierte Planungsdaten haben unterschiedliche Wege (siehe Abschnitt 5).

## 2. Rollen, Mandanten und Berechtigungen

- `User` wird über NextAuth authentifiziert. `Account`, `Session`, `VerificationToken` sind Authentifizierungsmodelle; die konfigurierte Login-Strategie ist in `src/auth.ts` nachzuvollziehen.
- Ein Nutzer kann mehrere `Membership`s haben; pro Nutzer ist eine `activeOrganizationId` gesetzt. Membership-Rollen: `OWNER`, `ADMIN`, `COACH`.
- Organisationen haben `isPersonal`, eine DLRG-Gliederungszuordnung und eigene Athleten, Gruppen, Disziplinen, Kader, Formulare und Dokumente.
- API-Prozeduren: öffentlich, authentifiziert, organisationsgebunden, Organisations-Admin (`OWNER`/`ADMIN`) und Owner. Die Mehrheit der Fach-API nutzt die aktive Organisation aus der Session. Zugriffe auf Datensätze sollen organisationsübergreifend ausgeschlossen sein.
- Organisationswechsel prüft Membership. Organisationserstellung macht den Ersteller zum Owner. Einladungen haben Ablaufzeit und Token; Rollenänderungen und Einladungspflege sind Admin-Funktionen. `COACH` ist der reguläre Organisationszugriff.
- **GLOBAL ist kein Organisationstyp im Schema.** Der einzige explizite globale Fachbereich ist `Discipline.global`. Globale Disziplinen werden zusammen mit organisationslokalen angeboten; Create setzt `global=false`, und Bearbeiten/Archivieren/Löschen adressiert nur die eigene Organisation. Es gibt keinen UI/API-Weg zum Erstellen globaler Disziplinen. Das Konzept ist daher effektiv ein lesbares Alt-/Seed-Feature und nicht die allgemeine mandantengemeinsame Organisationsstruktur.

## 3. Seiten und Einstiegspunkte

| Route | Zweck / Zustand |
|---|---|
| `/` | Öffentliche Landingpage |
| `/dashboard` | Dashboard mit Prüfung nicht zugeordneter Uploads (Admin-Bedienung über Modal/Liste) |
| `/athlete` | Athletenliste, Suche/Anzeige, neuen Athleten anlegen |
| `/athlete/[athleteId]` | Stammdaten, Kontakte, Foto, Abzeichen, Leistungen, Dokumente, Startberechtigung |
| `/organization` | Organisations-/DLRG-Gliederungsdaten, Mitglieder/Einladungen, Disziplinen |
| `/trainingGroup` | Trainingsgruppen verwalten |
| `/trainingGroup/[trainingGroupId]` | Gruppenmitglieder und Trainingsplanung |
| `/trainingGroup/[trainingGroupId]/trainingSession/[trainingSessionId]` | Legacy-Platzhalter, liefert derzeit `null` |
| `/squad` | Wettkampf-Kaderlisten verwalten |
| `/squad/[squadId]` | Kader-Athleten, Startberechtigungen und Signaturpakete |
| `/analytics` | Diagramme zu Leistungen (über Zeit und Alter) |
| `/courses` | Leere „Courses“-Seite, keine Fachfunktion implementiert |
| `/invite/[token]`, `/invite/accept` | Einladung ansehen/annehmen |
| `/auth/signIn`, `/auth/verifyRequest`, `/auth/error` | Login-/E-Mail-/Fehlerzustände |
| `/upload/[uploadFormSlug]` | Öffentlicher Upload einer Gesundheitsselbsterklärung; Success/Failure-Unterseiten |
| `/sign/[token]` | Öffentliche Unterschrift für Startberechtigung und Gesundheitserklärung |
| `/kari`, `/kari-quiz` | Öffentliche Kampfrichter-Regelkunde und Quiz |
| `/impressum` | Impressum |

Die UI ist überwiegend deutsch, einzelne Titel/Platzhalter englisch. Es gibt responsive Komponenten, Dialoge, Toasts, Lightboxen und Druckansichten. Eine Neuentwicklung sollte vorhandene Flows priorisieren, statt ungenutzte UI-Komponenten als Produktanforderung zu interpretieren.

## 4. Fachliche Anwendungsfälle

### Organisation und Mitglieder

Organisation anlegen, aktive Organisation auswählen, DLRG-Landesverband/Bezirk/Gliederungsname pflegen, Mitglieder und Rollen anzeigen/verwalten, Einladungslinks mit Ablauf erstellen und widerrufen. Organisationsdaten versorgen die Vorlagen für Startberechtigungen. Persönliche Organisationen (`isPersonal=true`) sind vom Einladungslink-Erstellen ausgeschlossen.

### Athletenverwaltung

Athleten pro Organisation anlegen und bearbeiten: Name, Geburtsdatum, Geschlecht (`MALE`, `FEMALE`, `OTHER`, `UNKNOWN`), Eintrittsdatum, Adresse und Passfoto. Athleten werden archiviert statt zwingend gelöscht; Listen können archivierte einbeziehen. Kontakte mit Namen, Telefon und E-Mail können je Athlet mehrfach verwaltet werden. Passfotos werden über presigned S3-URLs übertragen/abgerufen.

### Abzeichen und Prüfer

Abzeichen/Zertifikate je Athlet mit Typ, Datum, Prüfungsort und optionalem Prüfer. Prüfer sind organisationsbezogen und enthalten Name/Lizenznummer. Für `DRSA` sind Prüfer und Ort erforderlich. Abzeichen können eingesehen und gelöscht werden. Abzeichen werden außerdem beim Erstellen von Startberechtigungen als Quelle verwendet.

### Disziplinen und Leistungen

Disziplinen definieren Distanz/Wert, Einheit, Messgröße, Richtung „kleiner ist besser“, Disziplinbeschreibung (`what`) und Bahnlänge 25 oder 50 m. Disziplinen können archiviert werden; Löschen ist bei vorhandenen Leistungen untersagt. Leistungen gehören zu Athlet und Disziplin und speichern Messwert (positive ganze Zahl), Datum/Zeit, Ort und Zusatzinfo. Leistungen können erfasst, chronologisch angezeigt, gelöscht und in Diagrammen ausgewertet werden.

`global=true` ist ein Flag auf der Disziplin, kein eigener Tenant. Lesende Disziplinabfragen können globale sowie eigene Disziplinen liefern. Leistungsanlage und Analytics akzeptieren globale oder eigene Disziplinen. Das Schema erzwingt jedoch keine Einzigartigkeit oder Unveränderlichkeit globaler Disziplinen.

### Trainingsgruppen

Gruppen je Organisation mit Name und Beschreibung anlegen/bearbeiten. Athleten werden per Join-Modell `AthleteTrainingGroup` zugeordnet; eindeutige Paarung je Gruppe/Athlet. Gruppen-Detailansicht zeigt Mitglieder und bietet Bearbeitung.

### Trainingsplanung (aktuelle Implementierung)

Die aktuelle UI innerhalb einer Trainingsgruppe ist die Trainingsplanung. Ein Vorhaben besteht aus `rootPlan`, einer Liste von `subplans` (mit `id`, `parentId`, Planinhalt) und `activeNodeId`. Der Planinhalt ist bewusst flexibel/passthrough-JSON. Es gibt Planungstypen, Zyklen/Unterpläne und Einheiten sowie Kalender-/Wochenansichten, Makroplanung, Periodisierung, Live-Plan, Markdown-Editor/Interpretation, schnelle Planung, Serien, Import/Export und Druckansichten. Details/Regeln für dieses JSON sind im Code `src/client/coach/*` implementiert; diese Dateien sind maßgebliche Referenz für Feldformate und Bedienlogik.

Vorhaben-Snapshots werden pro Trainingsgruppe als JSON gespeichert. `revision` wird bei Änderungen erhöht; Update und Delete verwenden optimistische Konkurrenzprüfung und melden Konflikt, falls Revision nicht passt. Snapshotgröße ist serverseitig auf 2 MB begrenzt, Subplans auf 5000. Der Server prüft Gruppen- und Organisationszugehörigkeit. Nicht gespeicherte Entwürfe können als JSON exportiert werden. Frühere `TrainingSession`/`TrainingSeries`/`Plan`-Daten bleiben im Schema, werden aber laut README nicht automatisch in neue Planungssnapshots umgewandelt. Frühere lokale Browser-Interpretationen werden ebenfalls nicht automatisch migriert.

### Wettkampf-Kader

`CompetitionSquad` wird mit Name und Jahr pro Organisation angelegt. Athleten können zugeordnet/entfernt werden; Kader kann gelöscht werden. Eine Athleten-Kader-Zuordnung ist ein Join-Modell ohne explizite Eindeutigkeit. Detailansicht unterstützt Kader-Mitglieder und Erzeugung/Druck von Startberechtigungen. Kaderlisten können nach Jahr betrachtet werden; Athletenprofil zeigt den jüngsten Kader.

### Startberechtigungen, Upload und elektronische Signatur

Zwei zusammenhängende Wege existieren:

1. **Druckweg:** Startberechtigung wird für Athlet bzw. Kader aus Athlet-/Organisationsdaten, Adresse, Eintrittsdatum, Passfoto und Abzeichen als PDF erzeugt. Kaderdruck kann Auswahl von Athleten und Gesundheitsdeklarationen berücksichtigen. Es gibt zusätzlich gedruckte Dokumente aus signierten Unterlagen.
2. **Elektronischer Weg:** Organisationsnutzer veröffentlichen Signaturpakete für Kader-Athleten. Dabei werden Quellinformationen als Snapshot festgehalten und PDF-Entwürfe erzeugt/gehasht. Token wird gehasht gespeichert, Paket hat Ablauf und Status. Öffentliche Token-Seite zeigt zusammengefasste Daten und erlaubt Athletenunterschrift, optional Guardian-Unterschrift, Gesundheitsangabe samt Freitext bei Einschränkungen, Bestätigung und optionale E-Mail-Kopie. Erzeugte PDFs werden unveränderlich gespeichert und gehasht. Paket wird `READY_FOR_REVIEW`; Admin kann Details prüfen und genehmigen/ablehnen (mit Begründung), Links erneuern. Statuswerte: `AWAITING_SIGNATURES`, `READY_FOR_REVIEW`, `APPROVED`, `REJECTED`, `REVOKED`, `EXPIRED`. Audit-Events dokumentieren Publikation, Signatur und Review. Dokumenttypen sind Startberechtigung und Gesundheitsselbsterklärung; Gültigkeitsdaten werden gespeichert.

### Öffentlicher Upload von Gesundheitserklärungen

Organisation kann ein Uploadformular mit eindeutigem Slug und optionalem Ablauf bereitstellen. Öffentliche Formularseite prüft Slug/Ablauf, lädt Datei per presigned URL zu S3 und legt Metadaten ab (E-Mail, Athletenname, optional Geburtsdatum, Signaturdatum). Neuer Upload startet unverifiziert und ohne zugeordneten Athleten. Admin sieht nicht zugeordnete Eingänge, kann einen passenden Athleten zuweisen und damit verifizieren oder Dokument löschen. Upload und Signatur sind getrennte Flows.

### Analytik

Nutzerbezogene Diagramme (`Charts`) sind pro aktiver Organisation gespeichert: Modell, JSON-Konfiguration und Sortierrang. Nutzer kann Diagramme anlegen, aktualisieren, einzeln laden/löschen. Performance-Abfrage für ausgewählte Athleten/Disziplin ermöglicht die vorhandenen Auswertungen über Zeit und Alter. Ein Diagramm ist auf den aktuellen Nutzer und die Organisation begrenzt.

### Kampfrichter-Lernbereich

Öffentliche statische Lernseite mit Regeln/Erklärungen zu Rettungssportdisziplinen, eingebetteten Videos und Verweisen auf Regelwerk/Ressourcen; separates Quiz unter `/kari-quiz`. Dies ist vom organisationsgebundenen Verwaltungsbereich unabhängig.

## 5. Persistenzmodell / Schema-Katalog

Alle Tabellen sind in `prisma/schema.prisma` maßgeblich definiert; Datenbanknamen sind überwiegend Singular und per `@@map` festgelegt. Fremdschlüssel-/Beziehungslogik bei `relationMode="prisma"` ist in Prisma zu beachten.

| Modell | Inhalt / wichtige Beziehungen |
|---|---|
| `Organization` | Tenant, Name, personal-Flag, DLRG-Gliederung; besitzt Athleten, Gruppen, Mitglieder, Kader und Fachobjekte |
| `DLRGGliederung` | Landesverband, Bezirk, Name; wird von Organisation referenziert |
| `Membership` | Organisation + Nutzer + Rolle, unique pro Paar |
| `User`, `Account`, `Session`, `VerificationToken` | NextAuth-Nutzer, Provider-Konto, Session und Verifikation; Nutzer hat aktive Organisation |
| `Invitation` | Token, Organisation, Ersteller, Ablaufzeit |
| `Athlete` | Organisationsbezogene Stammdaten, Archivstatus, Foto-Key, Adresse, Gruppen/Kader/Leistungen/Abzeichen/Dokumente |
| `AthleteContact`, `Phone`, `Email`, `Address` | Athletenkontakte und Kontaktwege; optionale Adresse |
| `Certificate`, `CertificateExaminer` | Abzeichen und organisationsbezogene Prüfer |
| `Discipline`, `Performance` | Disziplinmetadaten samt global/archived Flag; Leistung pro Athlet/Disziplin |
| `TrainingGroup`, `AthleteTrainingGroup` | Organisationseigene Gruppe und eindeutige Athletenmitgliedschaft |
| `TrainingPlanningProject` | Snapshot-JSON, Revision, Zeitstempel, an Gruppe gebunden |
| `TrainingSession`, `TrainingSeries`, `Recurring`, `Plan`, `Attendance` | Legacy-/separates Trainingsterminmodell, Serienregeln, Planinhalt und Anwesenheit; nicht automatisch in neue Planungsprojekte übernommen |
| `CompetitionSquad`, `AthleteCompetitionSquad` | Saison/Jahr-Kader und Athletenzuordnung |
| `DocumentUploadForm`, `AthleteDocumentUpload` | Öffentlicher Formularslug/-ablauf und Upload-Metadaten/Zuordnung/Verifikation |
| `SignaturePacket`, `PacketSignature`, `SignatureAuditEvent`, `SignedAthleteDocument` | Signaturstatus, Quell-Snapshot/Hashes, Dokumentobjekt-Keys/Hashes, Signierende, Audit und Review |
| `Charts` | Nutzer- und organisationsgebundene Diagrammdefinition als JSON |

Schema-Enuma: `Gender`; `MembershipRole`; `RecursEvery`; `MonthlyRecurring`; `SignaturePacketStatus`; `SignatureRole`; `SignedDocumentType`; `DocumentUploadType`. Details/Spalten, Maps, Constraints und Indizes sind direkt aus dem Schema zu übernehmen. Zeit-/Datumsfelder sind teils `@db.Date`, teils Zeitstempel; das hat für Anzeige und Gültigkeit fachliche Bedeutung.

## 6. API-Flächen (tRPC)

Root-Router in `src/server/api/root.ts`; die Router-Dateien enthalten Eingabevalidierung, Berechtigungsprüfung und fachliche Seiteneffekte. Die folgenden Operationsnamen bilden den sichtbaren API-Katalog ab:

- `organization`: `setActive`, `create`, `update`, `getById`, `allOrganizations`, `getInvitations`, `deleteInvitation`, `createInvitation`, `changeRole`.
- `athlete`: `allAthletes`, `getById`, `getLatestCompetitionSquad`, Kontakt-CRUD, `printStartberechtigung`, Foto-URLs, `delete`, `create`, `update`, Performance-Anlage/-Löschung.
- `certificate`: `allForAthlete`, `create`, `delete`, `allExaminers`, `createExaminer`.
- `discipline`: `all`, `create`, `delete`, `archive`.
- `performance`: `create`, `delete`, `allForAthlete`.
- `trainingGroup`: `allTrainingGroups`, `getById`, `create`, `update`.
- `trainingPlanning`: `list`, `save`, `remove`.
- `competition`: `createCompetitionSquad`, `deleteCompetitionSquad`, `updateCompetitionSquad`, `printStartberechtigungen`, `printSignedStartberechtigungen`, `getSignedExportAvailability`, `getAllCompetitionSquads`, `getCompetitionSquadById`.
- `athleteUpload`: `documentUploadForm`, `athleteDocumentUploadUrl`, `storeAthleteDocument`, `unassignedDocuments`, `byId`, `assignDocument`, `deleteDocument`.
- `signature`: `publish`, `listForSquad`, `athleteDocuments`, `regenerateLink`, `publicPacket`, `sign`, `reviewDetails`, `review`.
- `analytics`: `performances`, `charts`, `chartById`, `deleteChart`, `updateChart`, `newChart`.

## 7. Externe Dienste und Dateien

- CockroachDB via Prisma/Postgres-Adapter; Konfiguration und Pflichtumgebungsvariablen stehen in `src/env.mjs` und `src/server/db.ts`.
- S3-kompatibler Speicher für Passfotos, Uploads, PDF-Entwürfe und finale signierte Dokumente; Zugriff meist über zeitlich begrenzte presigned URLs.
- E-Mail für Login/Benachrichtigung und optionale Kopie signierter Dokumente (Mailer-Konfiguration unter `src/server/mail`).
- PDF-Vorlagen/Erzeugung unter `src/server/athletes`, `src/server/signatures` und zugehörigen Router-Flows. Vorlagen-/Feldmapping sind fachlich relevant.
- Statische Inhalte und Ressourcen unter `public/` (Formulare, Kari-Dokumente, Medien).

## 8. Quellcode-Landkarte für die Reimplementierung

- `prisma/schema.prisma`: autoritatives relationales Modell.
- `src/server/api/routers/`: fachliche API und Berechtigungs-/Validierungsregeln.
- `src/server/api/trpc.ts`: Auth-, Tenant- und Rollenmiddleware.
- `src/pages/` und `src/app/`: Routen und Seitenkomposition.
- `src/client/components/athletes`, `squads`, `trainingGroups`, `organization`, `analytics`: primäre UI-Flows.
- `src/client/coach/`: wesentliche Trainingsplan-Domänenlogik; Kalender, Planung, Import/Export, Serien, Markdown, Interpretation, Periodisierung und Druck.
- `src/utils/`: Disziplinen, Wiederholungen, Wochentage, Athleten und weitere Fachhelfer.
- `src/server/athletes/`, `src/server/signatures/`, `src/server/s3/`, `src/server/mail/`: Dokumente und externe Systeme.
- `src/i18n/`: deutsche und englische Texte.
- `docs/coach/INTERPRETER-QUELLEN.md`: Quellen/Grundlagen des Trainingsplan-Interpreters.

## 9. Datenübernahme und Erhalt

Die zuvor unter `database_backup/` liegenden Datenbank-Backups wurden aus dem Repository entfernt, da sie personenbezogene Daten enthielten. Sie sind nicht Bestandteil dieser Spezifikation. Für eine Reimplementierung ist die tatsächliche Zieldatenbank zu identifizieren und ein geprüftes Mapping zu erstellen. Keine Beispieldaten oder Zugangsdaten in Dokumentation/Prompt übernehmen. Kritische Daten sind Athleten, Kontakte, Leistungen, Abzeichen, Zuordnungen, Kader, Signaturen, Uploads und Planungs-Snapshots. Object-Storage-Objekte müssen anhand der gespeicherten Keys mit migriert werden; ein DB-only Export reicht nicht.

Das aktuelle Projekt hat laut README keine Prisma-Migrationshistorie; es gibt additive SQL-Dateien für Trainingsplanung und Entfernung alter Gruppenlinks unter `prisma/sql/`. Diese Dateien sind zusätzliche Belege, ersetzen aber kein Live-Schema-/Dateninventar.

## 10. Bekannte Kanten und offene Verifikationen

- `GLOBAL` taucht als Disziplin-Flag/Anzeige auf, nicht als gelebte Organisationshierarchie. Eine Neuentwicklung sollte es nicht ohne Prüfung als Tenant oder globale Org nachbauen.
- Legacy-Trainingsmodelle existieren neben dem neuen Snapshot-basierten Planer. Alte Termine/Serien und neue Planprojekte sind getrennte Datenpfade.
- `/courses` und die einzelne alte Trainingssession-Route sind derzeit leer bzw. Platzhalter.
- README beschreibt lokalen Betrieb, aber nicht verlässlich den Produktionsbetrieb oder aktuelle Datenmengen.
- Für einen wirklich vollständigen Datenbestand sind Tabellen-/Zeilenzahlen, tatsächliche Constraints, Objekt-Storage-Inventar, produktive Env-Konfiguration, Backup-Zeitpunkt und vorhandene Produktionsfunktionen gesondert gegen die Live-Systeme zu prüfen. Dieses Dokument enthält absichtlich keine Personen-/Kontaktdaten oder Secrets.
- Bei der Reimplementierung Details wie PDF-Vorlagen, Signatur-Ablauf/Statusübergänge, Plan-JSON-Varianten und einzelne Formularvalidierungen anhand der verlinkten Quelldateien präzisieren; diese Spezifikation gibt einen Funktionskatalog, keinen vollständigen Zeile-für-Zeile-Codeport.

## 11. Referenzdateien

- `prisma/schema.prisma`
- `src/server/api/root.ts`, `src/server/api/trpc.ts`
- alle `src/server/api/routers/*.router.ts`
- alle Seiten unter `src/pages/` und `src/app/`
- `README.md`
- `docs/coach/INTERPRETER-QUELLEN.md`
