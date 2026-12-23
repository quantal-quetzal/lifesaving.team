# Rebuild-Dateninventar

Stand: 23.12.2026. Die Zahlen stammen aus einer lesenden `COUNT(*)`-Inventur der im Root-`.env` konfigurierten CockroachDB. Es wurden keine Datensatzinhalte ausgegeben oder verändert. Der S3-Bestand wurde nur nach Objektanzahl und Gesamtgröße gezählt.

## Datenbankbestand

| Legacy-Modell | Datensätze | Zielstatus |
| --- | ---: | --- |
| Organization | 63 | Convex `organizations`; DLRG-Angaben werden in die Organisation überführt |
| DLRGGliederung | 65 | kein eigenes Zielmodell; Werte in `organizations` abbilden |
| User | 58 | Convex Auth Identitäten und E-Mail-Adressen abgleichen |
| Account | 8 | Provider-Konten prüfen; bestehende Nutzer müssen sich neu anmelden |
| Session | 0 | nicht migrieren |
| VerificationToken | 334 | nicht migrieren; Tokens sind kurzlebig und neu auszustellen |
| Membership | 66 | Convex `memberships` |
| Invitation | 0 | Convex `invitations` |
| Athlete | 171 | Convex `athletes`; IDs, Archivstatus und Datumserhalt prüfen |
| Address | 81 | in `athletes.address` einbetten |
| AthleteContact / Phone / Email | 0 / 3 / 2 | kein Zielmodell; vor Migration Beziehungszuordnung sichern |
| CertificateExaminer | 2 | Convex `examiners` |
| Certificate | 74 | Convex `certificates` |
| CompetitionSquad / AthleteCompetitionSquad | 8 / 161 | Convex `squads` und `squadMemberships` |
| SignaturePacket | 43 | Convex `signaturePackets`; Token-Hashes und Statusverlauf erhalten |
| PacketSignature | 66 | Convex `packetSignatures` |
| SignatureAuditEvent | 127 | Convex `signatureAuditEvents` |
| SignedAthleteDocument | 66 | Convex `signedDocuments`; Storage-IDs und SHA-256 verifizieren |
| DocumentUploadForm / AthleteDocumentUpload | 1 / 60 | derzeit kein Zielmodell; Uploads und Formkonfiguration gesondert erhalten |
| Performance / Discipline | 22 / 6 | derzeit kein Zielmodell; Anwender-UI ist vorerst zurückgestellt |
| TrainingGroup / AthleteTrainingGroup | 0 / 0 | kein aktueller Anwenderfall |
| TrainingPlanningProject | 0 | kein Datensatz vorhanden |
| Attendance | 924 | derzeit kein Zielmodell; Beziehungen und Bedeutung vor Import klären |
| TrainingSession / Plan / TrainingSeries / Recurring | 125 / 1 / 11 / 18 | derzeit kein Zielmodell; Planungsdaten vor jedem Cutover erhalten |
| Charts | 0 | kein Datensatz vorhanden |

## Dateiablage

Der konfigurierte S3-Bucket enthält **500 Objekte mit 408.412.662 Bytes**. Diese Zählung enthält keine Objekt-Keys oder Inhalte.

| S3-Präfix | Objekte |
| --- | ---: |
| organizations/athletes | 219 |
| organizations/competition-squads | 18 |
| organizations/shop | 39 |
| organizations/signature-packets | 154 |
| organizations/uploads | 68 |
| system | 2 |

Die DB referenziert 270 unterschiedliche Objekte über Passfotos, Uploads, signierte PDFs und Signaturentwürfe; alle 270 existieren. Weitere **230 Objekte haben keine Referenz in den bekannten DB-Keyfeldern**: 161 unter `athletes`, 18 unter `competition-squads`, 39 unter `shop`, 8 unter `uploads`, 2 unter `signature-packets` und 2 unter `system`. S3-Keyinhalte wurden nicht ausgegeben. Convex hat aktuell Dateiablage für Passfotos, Gesundheitsdeklarationen und Signaturdokumente; nicht referenzierte Dateien dürfen nicht still ausgelassen werden.

## Migrationslücken und Gate

- Das Convex-Schema deckt Organisationen, Nutzer-Mitgliedschaften, Athlet:innen, Abzeichen, Kader und Signaturdaten ab. Kontakte, Leistungen/Disziplinen, Upload-Review, Anwesenheit und Trainingsplanung fehlen als Zielmodelle.
- Es existieren 39 Dateien im `shop`-Präfix, aber weder ein Shop-Modell im Prisma-Schema noch ein Shop-Zielmodell in Convex. Das bestätigt keine aktive Shop-Nutzung. Shop-UI bleibt außerhalb des Scopes; die Dateien gehören trotzdem in den Aufbewahrungsplan.
- Die Oberfläche darf weiterhin bewusst auf einzelne Bereiche verzichten. Das entscheidet jedoch nicht über die Aufbewahrung der vorhandenen Quelldaten. Für jeden nicht migrierten Datensatz braucht es vorab ein vereinbartes, überprüfbares Archivformat und einen Wiederherstellungsweg.
- Der vorgeschlagene, noch nicht implementierte Archivpfad steht in [LEGACY_DATA_RETENTION_CONCEPT.md](LEGACY_DATA_RETENTION_CONCEPT.md). Er erhält Daten, ohne dadurch Shop-, Bestzeiten- oder Trainings-Screens wieder einzuführen.
- Es wurde kein lokaler Datenbankdump oder S3-Inventar im Workspace gefunden. Ein wiederholbarer Importlauf ist daher noch nicht gegen eine isolierte Staging-Kopie erprobt.
- Vor dem Import: konsistente DB-Kopie und S3-Key-Inventar erstellen, Quell-IDs im Crosswalk erhalten, Dry Run gegen ein isoliertes Convex-Deployment ausführen und Datensatz-/Objektzahlen sowie Datei-Hashes vergleichen.
- Auth-Sessions und Verifikations-Tokens werden verworfen. Migrierte Nutzer müssen sich neu anmelden; Memberships bleiben erhalten.

**Ergebnis:** Die Quelle enthält mehr Daten als das aktuelle Convex-Zielmodell. Der nächste konkrete Gate-Schritt ist eine isolierte Quellkopie mit geschlossenem Mapping für die vorhandenen, aber noch nicht im Produkt modellierten Daten. Bis dahin läuft kein Import gegen das genutzte lokale Convex-Deployment.
