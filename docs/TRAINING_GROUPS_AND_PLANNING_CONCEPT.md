# Trainingsgruppen und Trainingsplanung

**Status:** Architektur- und Produktkonzept für den Rebuild. Noch keine Trainingsgruppen- oder Planungs-UI und keine Änderung am Convex-Schema. Die Legacy-Planungsdaten bleiben bis zur gesonderten Mappingentscheidung unverändert archiviert.

## Ziel und Begriffe

Eine Trainingsgruppe verbindet einen ausgewählten Athlet:innenkreis mit einer über die Zeit fortgeführten Planung. Sie ist kein eigener Parallelbereich neben Trainingsplanung: Gruppe und Planung bilden gemeinsam einen Arbeitsbereich. Gruppen bleiben einer Organisation zugeordnet; ein Athlet kann mehreren Gruppen angehören.

Die Planung hat immer dieselbe fachliche Ordnung:

1. **Saison** – Zeitraum und Arbeitskontext einer Trainingsgruppe.
2. **Makrozyklus** – große Trainingsphase mit übergeordnetem Ziel.
3. **Mesozyklus** – kompakter Trainingsblock innerhalb eines Makrozyklus.
4. **Mikrozyklus** – Planwoche innerhalb eines Mesozyklus.
5. **Trainingsplan** – konkrete Trainingseinheit innerhalb einer Planwoche.

Eine Saison enthält Makrozyklen; jeder Makrozyklus enthält Mesozyklen; jeder Mesozyklus enthält Mikrozyklen; jede Planwoche enthält konkrete Trainingspläne. Keine Ebene darf die Reihenfolge überspringen. Ein einzelner Plan ist nie ein Kind einer Saison oder eines Makrozyklus.

## Produktmodell und Bedienung

### Einstieg

„Trainingsgruppen“ steht als eigener Arbeitsbereich in der bestehenden Navigation. Die Seite zeigt aktive Gruppen der aktuellen Organisation als kompakte Liste mit Name, aktiver Saison und Athlet:innenzahl. Primäraktion: **Trainingsgruppe anlegen**. Leere Ansicht hat nur diese Aktion und keinen erklärenden Leertext.

Gruppenerstellung fragt nach Name und Athlet:innen. Die Auswahl ist Mehrfachauswahl mit Suche und Checkboxen, da mehrere Mitglieder gleichzeitig gewählt werden. Kein implizites Erzeugen einer Gruppe pro Trainingsplan.

### Gruppendetail

Der Gruppentitel ist immer sichtbar. Darunter sind zwei gleichrangige, klar getrennte Bereiche:

- **Mitglieder**: Suche, Hinzufügen, Entfernen, Athlet:innenprofil öffnen. Entfernen aus einer Gruppe löscht niemals das Athlet:innenprofil oder Pläne.
- **Planung**: Saisonliste und darin die Hierarchie Makro → Meso → Mikro → Training. Saisonwechsel wechseln den Planungs-Kontext, ohne die Gruppe zu wechseln.

Eine neue Gruppe ohne Saison zeigt eine knappe Aktion **Saison anlegen**. Dafür werden nur Beginn und Ende eingegeben. Der Saisonname ist eine abgeleitete Anzeige aus diesen Daten, etwa `2027/28`; es gibt kein zusätzliches Namensfeld. Der initiale Kader der Saison wird als Saisonroster gespeichert; spätere Änderungen an Gruppenmitgliedern schreiben alte Saisonroster nicht still um.

### Navigation durch Planung

Die Hierarchie kommt **nicht** in die globale App-Navigation. Global bleibt genau ein Einstieg „Trainingsgruppen“. Nach Auswahl einer Gruppe öffnet sich deren eigener Arbeitsbereich:

- Desktop: links innerhalb des Inhaltsbereichs eine schmale, einklappbare Baum-/Listenansicht; rechts der Inhalt des ausgewählten Knotens. Die globale Sidebar bleibt unverändert. Gruppenwechsel und Saisonwechsel bleiben im Gruppen-Kontext erreichbar.
- Mobil: keine zweite dauerhaft schmale Sidebar. Saison und Planungspfad erscheinen als kompakte Auswahl oben im Inhalt; Auswahl öffnet eine shadcn-`Sheet`-Liste mit derselben Baumstruktur. Zurück führt zum Elternknoten, ohne den globalen Arbeitsbereich zu verlassen.
- Der Baum beginnt bei Saison. Darunter erscheinen Makro, Meso und Mikro nach Datum sortiert; Trainingspläne erscheinen in der ausgewählten Mikro-Woche. Keine unbeschränkte Fünf-Ebenenliste in der globalen Sidebar.
- Labels werden abgeleitet: Saison aus Zeitraum, Makro/Meso aus Zeitraum, Mikro aus Kalenderwoche, Training aus Datum und Startzeit, sobald Startzeit fachlich nötig ist. Keine Pflichtfelder `Titel`, `Beschreibung` oder `Notizen` nur zur Beschriftung der Baumknoten.

- Saisonübersicht zeigt Zeitraum, Mitgliederzahl, Makrozyklen und deren Datumsbänder.
- Makrodetail zeigt Mesozyklen als geordnete Liste/Timeline.
- Mesodetail zeigt Planwochen mit Startdatum, Wochenziel und vorhandenen Trainingseinheiten.
- Mikrodetail zeigt die Woche Montag bis Sonntag und konkrete Trainingseinheiten in zeitlicher Reihenfolge.
- Eine Trainingseinheit zeigt zunächst nur das, was für ihre konkrete Planung notwendig ist. Dauer, Ort, Schwerpunkt, Inhalte und Notizen sind keine vorsorglichen Pflichtfelder. Der erste Trainingsplan-Slice muss mit dem Nutzerbedarf festlegen, was eine Einheit tatsächlich ausführbar macht; erst dann kommen genau diese Felder dazu.

Zurücknavigation erhält Gruppe, Saison und ausgewählten Pfad. Breadcrumbs verändern nicht die Kopfzeilenhöhe. Pro Ebene steht eine eindeutige Primäraktion am rechten Rand; übrige Zeilenaktionen im Drei-Punkte-Menü.

### Planwochen und Daten

Eine Planwoche wird mit einem Montag als `weekStart` gespeichert. Sie gehört zwingend zu genau einem Mesozyklus. Backend validiert, dass sie innerhalb des Mesozeitraums liegt und nicht doppelt dieselbe Woche in diesem Meso belegt. Wochen werden als Plain Date (`YYYY-MM-DD`) verarbeitet. Kalenderlogik rechnet nach ISO-Wochenregeln, nicht über UTC-Zeitstempel.

Trainingspläne gehören genau zu einer Planwoche. Mehrere Einheiten pro Woche sind erlaubt. Datum muss in die Planwoche fallen. Reihenfolge kann per `position` angepasst werden; Standard ist Datum, danach Position.

## Minimaler Convex-Datenzuschnitt

Drei fachliche Tabellen reichen für den ersten vollständigen vertikalen Flow. Keine separate Tabelle für Makro-, Meso-, Mikro- und Trainingsebene:

### `trainingGroups`

- `organizationId: Id<"organizations">`
- `name: string`
- `createdAt`, `updatedAt`
- Index `by_organization_and_name`

### `trainingPlans` – Saison, Zyklen, Woche und Einheit als typisierte Baumknoten

- `organizationId: Id<"organizations">`
- `groupId: Id<"trainingGroups">`
- `parentId: Id<"trainingPlans"> | null`
- `kind: "SEASON" | "MACRO" | "MESO" | "MICRO" | "SESSION"`
- `startsOn`, `endsOn`: Plain Date strings
- `weekStart`: optional, nur bei `MICRO`, stets Montag
- `position: number`
- keine generischen `title`, `description` oder `notes`-Felder. Zykluslabels werden aus Daten und Ebene abgeleitet.
- Trainingsinhalte kommen erst im eigenen Trainingseinheiten-Slice als kleine, fachlich begründete Felder hinzu; kein optionaler JSON-Sammelcontainer.
- `createdAt`, `updatedAt`
- Indizes `by_group_and_parent_and_position`, `by_group_and_kind_and_start`, `by_parent_and_position`

**Integritätsregeln** werden zentral in `convex/lib/trainingPlanning.ts` validiert und von jeder Mutation verwendet:

- SEASON hat `parentId = null`; alle übrigen Ebenen haben einen Parent derselben Organisation und Gruppe.
- Nur erlaubte Kanten: SEASON→MACRO→MESO→MICRO→SESSION.
- Start ≤ Ende; Kind-spezifische Pflichtfelder und Details werden streng geprüft.
- `weekStart` liegt auf Montag, MICRO-Zeitraum entspricht exakt der Planwoche, und diese Woche überschneidet keine zweite Woche desselben MESO.
- SESSION-Datum liegt innerhalb seiner MICRO-Woche.
- Rekursive Löschungen sind keine Clientoperation: Gruppe/Saison und abhängige Nachfahren werden serverseitig kontrolliert, mit sichtbarer Bestätigung für den betroffenen Umfang.
- Alle Query- und Mutationpfade prüfen Membership und `organizationId` an jedem übergebenen Knoten. Ein Client darf keine Gruppe mit fremdem Parent oder Organisations-ID verbinden.

### `trainingSeasonAthletes` – eingefrorener Saisonroster

- `organizationId: Id<"organizations">`
- `seasonId: Id<"trainingPlans">` (muss `kind = SEASON` sein)
- `athleteId: Id<"athletes">`
- `createdAt`
- Indexe `by_season`, `by_organization_and_athlete`, eindeutiger Paarcheck in Mutationen

Diese Tabelle verhindert, dass eine spätere Gruppenänderung rückwirkend Planungszusammenhänge verändert. Gruppenmitglieder sind die aktuelle Zuordnung; Saisonmitglieder sind der explizite historische Arbeitskader. Saisonerstellung kopiert aktuelle Gruppenmitglieder atomar in den Roster. Hinzufügen/Entfernen danach ist eine bewusste Saisonaktion.

Eine erste Version speichert keine einzelnen Anwesenheiten, Bestzeiten oder Belastungsdaten. Sie bildet Saisonplanung und Gruppenzugehörigkeit ab. Solche fachlich anderen Use Cases bekommen erst bei bestätigtem Bedarf eigene Slices und Datenmodelle.

## CRUD und Lebenszyklus

- Gruppe: anlegen, umbenennen, Mitglieder bearbeiten, archivieren/wiederherstellen. Hart löschen nur ohne Planungshistorie; andernfalls Archivierung.
- Saison/Zyklus/Woche/Training: erstellen, lesen, bearbeiten, löschen mit Auswirkungen auf Nachfahren explizit anzeigen.
- Datumsänderung eines übergeordneten Zyklus darf Kinder nicht still aus dem Zeitfenster schieben. Mutation entweder mit nachvollziehbarer Anpassung der Nachfahren bestätigen oder mit konkretem Konflikt ablehnen.
- Gleichzeitige Änderungen verwenden `updatedAt`/Revision und weisen veraltete Bearbeitungen ab; kein stilles Überschreiben des Planungsbaums.
- Kein Druck, Export, Trainingsgruppenmanagement für Coaches außerhalb ihrer Membership oder Vorlagenkatalog im ersten Release.

## Slice-Reihenfolge

1. **Gruppen-CRUD**: Listen-/Detailrahmen, Gruppe anlegen/bearbeiten/archivieren; noch ohne Saisonplanung.
2. **Mitglieder**: Suche, Mehrfachauswahl, Hinzufügen/Entfernen und Profil-Quicklink; Mehrfachgruppenmitgliedschaft prüfen.
3. **Saison**: Saison CRUD und atomarer Saisonroster aus Gruppenmitgliedern; leere Gruppe/Saison und Plain Dates prüfen.
4. **Makrozyklen**: CRUD, Datumsfenster und Sortierung innerhalb Saison.
5. **Mesozyklen**: CRUD und Kind-im-Elternzeitraum-Prüfung.
6. **Mikrozyklen/Planwochen**: Montag-basierte Planwoche, doppelte/überlappende Wochen verhindern, Kalenderansicht der Woche.
7. **Trainingseinheiten**: CRUD innerhalb Mikrozyklus, Datum/Dauer/Inhalt validieren.
8. **Planungsqualität**: Konflikt- und Revisionstests, Tastatur-/Responsive-Prüfung aller betroffenen Ebenen.
9. **Legacy-Abgleich**: `TrainingPlanningProject.snapshot` und alte Trainingsmodelle nur gegen isolierte Kopie inventarisieren; explizite Feldzuordnung und Archivbeleg, keine automatische Übernahme in die neue Hierarchie.

## Gate vor Implementierung

- Fachlich: Gruppenzuordnung, Mehrfachmitgliedschaft, Saisonroster und Datumsgrenzen an Beispielen bestätigen.
- Modell: Convex-Validatoren und Mutationen lassen Cross-Organization-IDs, falsche Ebenen, invalid dates, fehlende Wochenstarts, Doppelwochen und Orphans zuverlässig scheitern.
- UX: jede Ebene hat einen klaren Kontext, knappe Liste, eindeutige Primäraktion und einen nachvollziehbaren Zurückpfad. Keine Tabellen-/Formularüberladung.
- Accessibility: Tastaturbedienbare Baum-/Listenaktionen, sichtbarer Fokus, Checkboxen für Gruppen-/Saisonmehrfachauswahl; Radio nur für eine exklusive Wahl.
- Migration: Legacy-Snapshots bleiben unangetastet, bis ein Dry Run und Daten-Erhalt-Gate bestanden sind.
- Qualität: Lint, TypeScript-Build, Logik-/Edge-Tests und Browser-Flows pro Slice; visuelle Prüfung bei schmaler, mittlerer und großer Breite.

## Offene Produktentscheidungen vor späteren Slices

Nicht im Schema vorwegnehmen: Definition einer Saison (Kalenderjahr, Schuljahr oder frei), ob mehrere aktive Saisons pro Gruppe parallel erlaubt sind, welche minimale Eingabe eine nutzbare Trainingseinheit definiert und ob Trainingszeit überhaupt zu Beginn erfasst werden muss. Der erste Saison-Slice verwendet frei gesetzte Start-/Enddaten und erlaubt parallele Saisons, solange keine bestätigte Regel dagegen spricht; UI zeigt die Datumsrange eindeutig. Sobald Daten aus der Altplanung vorliegen, konkrete Beispiele vor einem weitergehenden Inhaltsmodell prüfen.
