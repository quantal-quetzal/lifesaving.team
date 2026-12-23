# Legacy → Convex Migrations-Crosswalk

Status: Vorbereitung anhand von `prisma/schema.prisma`, `apps/rebuild/convex/schema.ts` und der lesenden Inventur vom 23.12.2026. **Kein Import wurde ausgeführt.** Das Dokument ist ein ausführbarer Mapping-Vertrag für einen späteren Import gegen isolierte Kopien, kein Go für das aktive Convex-Deployment.

## Regeln für alle Datensätze

- Jede Legacy-ID wird im Importmanifest und Crosswalk als Quell-ID erhalten. Convex `_id` wird neu erzeugt; Beziehungen werden ausschließlich über den Crosswalk aufgelöst.
- Quelldatensatzanzahl und Zielanzahl werden pro Modell protokolliert. Keine stillen Drops, keine automatische Dublettenverschmelzung.
- Nullable Felder bleiben nullable. Leere Strings werden nicht ohne explizite Regel in `null` oder umgekehrt umgewandelt.
- `@db.Date` wird als lokales Kalenderdatum `YYYY-MM-DD` migriert, niemals als UTC-Zeitpunkt. Datetime-Werte behalten den instant-basierten Legacy-Wert in Millisekunden.
- Unbekannte Enum-Werte, ungültige Beziehungen und nicht abbildbare Felder landen in einer Fehlerdatei mit Quell-ID; der Lauf schlägt standardmäßig fehl.
- Objektdateien werden vor dem Datensatzimport inventarisiert und gehasht. Ziel-Storage-IDs werden anschließend über Quell-Key-Crosswalk gesetzt. Dateien ohne eindeutige Beziehung bleiben im Archivmanifest.

## Produktdaten mit Convex-Zielmodell

| Legacy-Modell/Feld | Convex-Ziel | Mapping und Prüfregel |
| --- | --- | --- |
| `Organization.id` | `organizations` | Neue `_id`; ID-Crosswalk für abhängige Tabellen. |
| `Organization.name` | `organizations.name` | Direkt übernehmen. |
| `Organization.isPersonal` | — | Kein Zielkonzept. Erhalt im Roharchiv; keine implizite Personal-Org erzeugen. |
| `Organization.dLRGGliederungId` + `DLRGGliederung.{landesverband,bezirk,name}` | `organizations.{landesverband,bezirk,gliederung}` | Über die Relation auflösen. Bestehende Werte erhalten; keine Namensnormalisierung ohne separaten Konfliktbericht. |
| `Organization.createdAt` | `organizations.createdAt` | Unix-Millisekunden; Roundtrip gegen Quelle prüfen. `createdBy` ist aus den aktuellen Legacy-Feldern nicht sicher ableitbar und bleibt ein offener Importentscheid. |
| `Membership.{organizationId,userId,role,createdAt}` | `memberships` | Beide IDs über Crosswalk. Rolle 1:1; unbekannte Werte sind Fehler. `User`-Zuordnung muss vorab durch Auth-Abgleich bestätigt werden. |
| `User`, `Account` | Convex Auth `users` / Archiv | Keine Session-/Provider-Geheimnisse übertragen. Nutzerzuordnung nur über bestätigte E-Mail-Identität; Accounts und nicht zuordenbare Nutzer im eingeschränkten Archiv erhalten. |
| `Athlete.{id,organizationId,name,dateOfBirth,gender,archived,orgEntryDate}` | `athletes` | ID/Org via Crosswalk. `name` nach bestehender Vor-/Nachnamensregel zerlegen; Ein-Wort-Namen erhalten, keine Namen verwerfen. Beide `@db.Date` als Plain Dates. Gender direkt. |
| `Athlete.addressId` → `Address` | `athletes.address` | `addressLine1`, `addressLine2`, `zipCode`, `city`, `country` einbetten. Nicht referenzierte Address-Datensätze im Roharchiv zählen. |
| `Athlete.passportPhotoKey` | Storage + `athletes.photoStorageId/photoMimeType` | Objekt anhand Key finden, SHA-256 vor/nach Kopie vergleichen. MIME aus verlässlichen Metadaten/Datei ermitteln; bei Unsicherheit im Fehlerbericht belassen, nicht raten. |
| `CertificateExaminer.{organizationId,examinerName,examinerLicenseNumber}` | `examiners.{organizationId,name,licenseNumber}` | Organisation per Crosswalk; eindeutige Quell-ID-Zuordnung statt Namens-Deduplizierung. |
| `Certificate.{athleteId,type,date,examLocation,examinerId}` | `certificates` | Optionale `athleteId` und `examinerId` bleiben nullable; Datum als Plain Date. Verwaiste Beziehungen zählen und blockieren Freigabe. |
| `CompetitionSquad.{organizationId,name,year}` | `squads` | Organisation per Crosswalk, Name/Jahr direkt. |
| `AthleteCompetitionSquad.{athleteId,competitionSquadId}` | `squadMemberships` | Join über beide Crosswalks. Null `competitionSquadId`-Zeilen (falls vorhanden) in Fehlerbericht und Archiv, nicht verwerfen. |
| `SignaturePacket` | `signaturePackets` | IDs zu Org/Kader/Athlet/Ersteller/Reviewer auflösen. Status, Revision, Guardian-Pflicht, Snapshot und Hash erhalten. `tokenHash` nie als Klartext behandeln. |
| `PacketSignature` | `packetSignatures` | Packet-ID mappen; Rolle, Name und signedAt unverändert übertragen. |
| `SignatureAuditEvent` | `signatureAuditEvents` | Packet-ID mappen; JSON `data` nur bei Validator-Kompatibilität strukturiert übernehmen, sonst Original-JSON im Archiv erhalten und Importfehler ausweisen. |
| `SignedAthleteDocument` | `signedDocuments` + Convex Storage | Packet/Athlet/Org mappen; `s3Key` auf Storage-ID; SHA-256 muss exakt passen. `validUntil` als Plain Date. |

## Daten ohne aktuelles Produktziel

Folgende Daten bleiben zunächst im unveränderten Roharchiv samt Beziehungen und Dateiverweisen. Ein späteres Produktfeature braucht eine eigene fachliche Entscheidung und ein separates Zielmodell; UI darf aus der Aufbewahrung nicht automatisch entstehen.

| Legacy-Bereich | Inventur | Aufbewahrung / offene Mappingfrage |
| --- | ---: | --- |
| `AthleteContact`, `Phone`, `Email` | 0 / 3 / 2 | Exakte Eigentümerrelation, auch direkte Athlete-Kontakte, erhalten. Keine Eltern-/Kontakt-UI ohne Fachfreigabe. |
| `Performance`, `Discipline` | 22 / 6 | Werte, Einheiten, Vergleichsrichtung, globale Kennzeichnung und Beziehungen gemeinsam erhalten. Bedeutung/Verwendung offen. |
| `TrainingGroup`, `AthleteTrainingGroup`, `TrainingPlanningProject`, `TrainingSession`, `Plan`, `TrainingSeries`, `Recurring`, `Attendance` | 0 / 0 / 0 / 125 / 1 / 11 / 18 / 924 | Gesamten Planungsgraph inklusive JSON-Snapshots und Teilnahmebeziehungen erhalten. Keine Annahme, dass leere Gruppen bedeuten, dass Sessions/Attendance entbehrlich sind. |
| `DocumentUploadForm`, `AthleteDocumentUpload` | 1 / 60 | Uploadtyp, Formular-Slug, Ablauf, Uploader-Mail, gemeldeter Name/Geburtsdatum, sign date, verifiziert, optionale Zuordnung und Datei erhalten. Zugeordnete Gesundheitsdokumente erst nach fachlicher Zuordnungsprüfung in `healthDeclarations` migrieren; alle anderen archivieren. |
| `Charts` | 0 | Schema/Modell dokumentieren, keine Zielrecords erwartet. |
| Alle 230 nicht referenzierten S3-Objekte | 230 | Rohobjekt unverändert sichern, Key/Größe/Hash/Präfix im eingeschränkten Manifest; keine Löschung und keine öffentliche Ablage. Das Präfix `shop` bleibt archiviert, obwohl keine Shop-UI geplant ist. |

## Auth- und Sicherheitsmapping

- `Session`- und `VerificationToken`-Daten werden nicht in Convex Auth importiert. Verifizierungswerte sind zeitlich begrenzt; bestehende Nutzer melden sich neu an.
- `User`/`Account`-Zuordnung zu Convex Auth ist ein Cutover-Gate: bestätigte Identität, E-Mail-Verifizierung und Membership müssen zusammenpassen. Keine automatische Kontoübernahme nur anhand unbestätigter E-Mail-Zeichenfolge.
- Legacy-Token-Hashes, Signaturdokument-Hashes und Auditdaten bleiben erhalten. Keine Roh-S3-Keys, E-Mails oder persönlichen Daten in öffentliche Logs, Git oder frei lesbare Reports schreiben.

## Abnahme vor Import

1. Isolierte, zeitpunktgleiche DB- und S3-Kopie erstellen; Erreichbarkeit/ACLs der Kopien nachweisen.
2. Inventar wiederholen und Summen mit `REBUILD_DATA_MIGRATION_INVENTORY.md` vergleichen. Abweichungen erklären.
3. Crosswalk-Dateien für jede Quell-ID und jedes Objekt erzeugen; referenzierte und nicht referenzierte Objekte getrennt zählen.
4. Dry Run muss 0 ungeklärte Pflichtbeziehungen, 0 stille Verluste und übereinstimmende Datei-Hashes haben. Nicht modellierte Zeilen müssen im Roharchiv nachweisbar sein.
5. Mindestens zwei Läufe auf frischer isolierter Zielkopie reproduzieren; Datensatz-, Beziehung-, Datei- und Hashberichte vergleichen.
6. Fachliche Prüfung von Organisationen/Memberships, Plain Dates, Kaderzuordnungen und unterschriebenen Dokumenten; erst danach eigener Import-Gate-Beschluss.

## Aktuell blockiert

Es liegt keine isolierte Quellkopie und kein Key-Inventar im Workspace vor. Die Quellzählung allein reicht nicht für Dry Run oder Datenimport. Der aktuelle lokale Convex-Dev-Stand ist kein Migrationsziel. Der gesonderte visuelle Kader-Gate-Nachweis steht weiterhin im [Rebuild-Checkpoint](REBUILD_CHECKPOINT_2026-12-23.md).
