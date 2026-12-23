# Konzept: Legacy-Daten erhalten, ohne alte Screens wieder einzuführen

## Empfehlung

Alle fachlichen Quelldaten und S3-Objekte beim Cutover erhalten. Nur bestätigte, weiterhin genutzte Anwendungsfälle werden in reguläre Convex-Tabellen und Screens überführt. Nicht mehr genutzte oder fachlich ungeklärte Daten werden als private, unveränderliche Legacy-Archiveinträge übernommen und zunächst nicht in der Oberfläche angeboten. Kurzlebige Auth-Sessions, Verifikationstokens und Provider-Zugriffstokens werden verworfen; Nutzer melden sich neu an.

So bleibt das Produkt schlank, während eine spätere Wiederaufnahme eines Bereichs nicht von einem veralteten Datenbankdump abhängt.

## Archivmodell

Ein versionierter Import schreibt pro Quellzeile mindestens:

- Quelltyp, Quell-ID und optionale Organisations-ID
- Originaldatensatz als JSON mit stabiler Datums-/Null-Konvertierung
- SHA-256 des kanonischen Payloads
- Importlauf-ID und Zeitpunkt
- Ziel-ID, falls derselbe Datensatz zusätzlich in ein aktives Convex-Modell übernommen wird

Dateien gehen vollständig in private Convex Storage. Zu jedem Objekt werden Quell-Key, Präfix, Bytezahl, Content-Type, SHA-256 und Verknüpfungen zu archivierten oder aktiven Datensätzen protokolliert. Quell-Keys und personenbezogene Inhalte gehören nie in Logs.

## Umgang mit derzeit ungeklärten Bereichen

- **Shop:** 39 S3-Objekte liegen im Shop-Präfix; im Prisma-Schema gibt es kein Shop-Modell. Die Dateien werden archiviert, aber kein Shop-Screen und keine Produktlogik werden daraus abgeleitet.
- **Leistungen/Disziplinen:** 22 Leistungen und 6 Disziplinen bleiben außerhalb der aktuellen Oberfläche. Ihre Quelldatensätze und Relationen bleiben archiviert.
- **Kontakte:** 3 Telefonnummern und 2 E-Mail-Adressen bleiben mit ihrer exakten Quellrelation erhalten. Es gibt keine AthleteContact-Zeilen.
- **Trainings-/Anwesenheitsdaten:** Gruppen und Zuordnungen sind leer; gleichzeitig existieren 924 Attendance-, 125 Session-, 1 Plan-, 11 Series- und 18 Recurring-Zeilen. Die Tabellen werden nicht als bedeutungslos behandelt, nur weil Trainingsgruppen nicht genutzt wurden.
- **Upload-Review:** 1 Upload-Form und 60 Dokument-Uploads bleiben samt 68 Storage-Objekten erhalten; fehlende Referenzen werden im Report ausgewiesen.
- **Anmeldung:** Nutzeridentitäten und Organisationsmitgliedschaften werden gezielt gemappt. Session-/Verifikations-/Provider-Tokens werden nicht archiviert; sie sind keine zu erhaltenden Produktdaten.
- **Historische Dateien:** Alle 230 nicht über bekannte DB-Keyfelder referenzierten Objekte bleiben im privaten Archiv, bis ihre Bedeutung geklärt ist.

## Zugriff und Wiederherstellung

Legacy-Archiveinträge erhalten keinen normalen UI-Zugriff. Eine spätere Wiederherstellung erfordert eine geprüfte Migration aus Archivpayload plus Crosswalk in reguläre Convex-Tabellen. Archivdateien werden nur über eine berechtigte serverseitige Route ausgeliefert. Export und Restore müssen Hashes prüfen und Summen gegen das Inventar abgleichen.

## Gate vor Umsetzung

1. Isolierten, konsistenten DB-Snapshot und S3-Inventar für Staging bereitstellen.
2. Mapping jeder Quelltabelle und jedes Objektpräfixes auf aktives Modell oder Legacy-Archiv festschreiben.
3. Convex-Schema- und Speicherlimits mit repräsentativen Plan-/Upload-Datensätzen prüfen.
4. Dry Run wiederholen und beweisen: alle Zeilen sind aktiv migriert oder archiviert; alle 500 Objekte sind kopiert oder mit dokumentierter Ausnahme gesperrt.

Diese Inventur ist noch kein Import. Sie enthält ausschließlich aggregierte Counts; keine Datensätze, E-Mail-Adressen, Object-Keys oder Datei-Inhalte.
