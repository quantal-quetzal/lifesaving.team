# Trainingsgruppen und Trainingsplanung

**Status:** Gruppen, Mitglieder und die Planungs-Hierarchie Saison → Makro → Meso → Mikro sind in der Rebuild-App umgesetzt. Die Saison wird aus Hauptwettkämpfen automatisch periodisiert; ein eigener, URL-adressierbarer Wizard prüft und übernimmt Makro-, Meso- und Mikrozyklen gemeinsam. Trainingsinhalte unterhalb der Planwoche bleiben ein eigener Folge-Slice. Legacy-Planungsdaten bleiben bis zur gesonderten Mappingentscheidung unverändert archiviert.

## Ziel und Begriffe

Eine Trainingsgruppe verbindet einen ausgewählten Athlet:innenkreis mit einer über die Zeit fortgeführten Planung. Sie ist kein eigener Parallelbereich neben Trainingsplanung: Gruppe und Planung bilden gemeinsam einen Arbeitsbereich. Gruppen bleiben einer Organisation zugeordnet; ein Athlet kann mehreren Gruppen angehören.

Die Planung hat immer dieselbe fachliche Ordnung:

1. **Saison** – Planungszeitraum einer Jahresgruppe. Die Gruppensaison kann mehrere Kalenderjahre umfassen.
2. **Makrozyklus** – große Trainingsphase, die eigenständig datiert ist und über den Saisonzeitraum hinausreichen darf.
3. **Mesozyklus** – kompakter Trainingsblock innerhalb eines Makrozyklus.
4. **Mikrozyklus** – Planwoche innerhalb eines Mesozyklus.
5. **Trainingsplan** – konkrete Trainingseinheit innerhalb einer Planwoche.

Eine Saison ordnet Makrozyklen; jeder Makrozyklus enthält Mesozyklen; jeder Mesozyklus enthält Mikrozyklen. Konkrete Trainingspläne folgen später unter einer Planwoche. Keine Ebene darf die Reihenfolge überspringen. Saison und Makrozyklus dürfen Jahresgrenzen überschreiten; Makrozyklen müssen weder in der Saison liegen noch diese vollständig ausfüllen. Mesozyklen liegen innerhalb ihres Makrozyklus, Planwochen vollständig innerhalb ihres Mesozyklus.

## Produktmodell und Bedienung

### Einstieg

„Trainingsgruppen“ steht als eigener Arbeitsbereich in der bestehenden Navigation. Die Seite zeigt standardmäßig Gruppen des aktuellen Jahres als kompakte Liste mit Name und Athlet:innenzahl. Der Jahreswähler öffnet frühere oder nächste Jahre. Primäraktion: **Gruppe anlegen**.

Eine Trainingsgruppe gehört genau zu einem Jahr; dieses ist ihr Saisonkontext. Anlage fragt nur nach Name und Jahr. Mitglieder werden anschließend über die Gruppenansicht zugeordnet, mit Mehrfachauswahl und Suche. Ein Athlet kann in mehreren Gruppen desselben Jahres sein.

### Gruppendetail

Der Gruppentitel ist immer sichtbar. Darunter sind zwei gleichrangige, klar getrennte Bereiche:

- **Mitglieder**: Suche, Hinzufügen, Entfernen, Athlet:innenprofil öffnen. Entfernen aus einer Gruppe löscht niemals das Athlet:innenprofil oder Pläne.
- **Planung**: die zur Gruppe gehörende Saison und darin die Hierarchie Makro → Meso → Mikro → Training.

Eine neue Gruppe erzeugt im Datenmodell zugleich eine Saison-Entität. Das Jahr bleibt in der Gruppenoberfläche, damit die Bedienung dem Kader folgt. **In {Jahr} übernehmen** erzeugt eine neue Jahresgruppe samt Saison und kopiert die Mitglieder. Die neue Gruppe ist danach unabhängig; spätere Änderungen an einer Jahresgruppe schreiben andere Jahre nicht um. Die Standardansicht bleibt beim aktuellen Jahr, ein Archiv-Schalter ist nicht nötig.

### Navigation durch Planung

Die Hierarchie kommt **nicht** in die globale App-Navigation. Global bleibt genau ein Einstieg „Trainingsgruppen“. Nach Auswahl einer Gruppe öffnet sich deren eigener Arbeitsbereich:

- Desktop: links innerhalb des Inhaltsbereichs eine schmale, einklappbare Baum-/Listenansicht; rechts der Inhalt des ausgewählten Knotens. Die globale Sidebar bleibt unverändert. Gruppenwechsel und Saisonwechsel bleiben im Gruppen-Kontext erreichbar.
- Mobil: keine zweite dauerhaft schmale Sidebar. Saison und Planungspfad erscheinen als kompakte Auswahl oben im Inhalt; Auswahl öffnet eine shadcn-`Sheet`-Liste mit derselben Baumstruktur. Zurück führt zum Elternknoten, ohne den globalen Arbeitsbereich zu verlassen.
- Der Baum beginnt bei Saison. Darunter erscheinen Makro, Meso und Mikro nach Datum sortiert; Trainingspläne erscheinen in der ausgewählten Mikro-Woche. Keine unbeschränkte Fünf-Ebenenliste in der globalen Sidebar.
- Labels werden abgeleitet: Saison aus Zeitraum, Makro/Meso aus Zeitraum, Mikro aus Kalenderwoche, Training aus Datum und Startzeit, sobald Startzeit fachlich nötig ist. Keine Pflichtfelder `Titel`, `Beschreibung` oder `Notizen` nur zur Beschriftung der Baumknoten.

- Saisonübersicht zeigt Zeitraum, Mitgliederzahl, Makrozyklen und deren Datumsbänder. Das Timeline-Fenster wächst mit den Makrozyklen, auch wenn sie vor der Saison beginnen oder danach enden.
- **Saisonhighlights zur Makrozyklusplanung** sind Stichtage mit optionalem Namen. Makrozyklen werden nur aus diesen Highlights erzeugt; ohne Highlights wird kein Zyklus angelegt. Sonstige Ereignisarten bleiben aus diesem Slice heraus.
- Die mehrstufige Planung öffnet als eigene Seite innerhalb des Gruppenbereichs, nicht als Dialog. `wizard` und `wizardStep` liegen im URL-Query-State; Abbrechen oder Zurück führt zur Gruppe und erhält den ausgewählten Saisonkontext. Die Vorschau zeigt Zeitachse, Makros und deren EZ/GZ/VZ/WZ/ÜZ-Phasen, bevor sie übernommen werden.
- Die Geschäftslogik liegt rein und testbar in `apps/rebuild/src/features/training/seasonPeriodization.ts` und folgt `docs/TRAININGSPLANUNG_KONZEPT.md`: Start auf Montag normalisieren, Highlights nach Kalenderwoche sortieren, einen Makrozyklus pro Highlight anlegen, Übergänge bei engem Abstand kürzen und mindestens vier Wochen je Makrozyklus sicherstellen. Jeder Makrozyklus erhält eine Meso-Aufteilung einschließlich genau einer WZ im Highlight-Fenster; jede Meso-Aufteilung besteht aus vollständigen ISO-Planwochen. Sommer-/Jahresgrenzen sind kalenderbasiert und timezonefrei.
- Die Übernahme ist eine einzelne Convex-Mutation mit Membership- und Revisionsprüfung. Bestehende Nachfahren werden nur nach expliziter Bestätigung ersetzt; Highlights und generierte Makro-, Meso- und Mikrozyklen werden atomar gespeichert.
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

### `trainingGroups` – Gruppe eines Jahres

- `organizationId: Id<"organizations">`
- `name: string`
- `year: number`
- `createdAt`, `updatedAt`
- Index `by_organization_and_year_and_name`; die Mutation hält Name/Jahr innerhalb einer Organisation eindeutig.

### `trainingPlans` – Saison, Zyklen und Woche als typisierte Baumknoten

- `organizationId: Id<"organizations">`
- `groupId: Id<"trainingGroups">`
- `parentId: Id<"trainingPlans"> | null`
- `kind: "SEASON" | "MACRO" | "MESO" | "MICRO"`
- `startDate`, `endDate`: optional for legacy season roots; new values are validated plain dates
- `position: number`
- keine generischen `title`, `description` oder `notes`-Felder. Zykluslabels werden aus Daten und Ebene abgeleitet.
- Trainingsinhalte kommen erst im eigenen Trainingseinheiten-Slice als kleine, fachlich begründete Felder hinzu; kein optionaler JSON-Sammelcontainer.
- `createdAt`, `updatedAt`
- Indizes `by_group_and_parent_and_position`, `by_group_and_kind_and_start`, `by_parent_and_position`

**Integritätsregeln** werden zentral in `convex/lib/trainingPlanning.ts` validiert und von jeder Mutation verwendet:

- SEASON hat `parentId = null`; alle übrigen Ebenen haben einen Parent derselben Organisation und Gruppe.
- Nur erlaubte Kanten: SEASON→MACRO→MESO→MICRO.
- Start ≤ Ende; Kind-spezifische Pflichtfelder und Details werden streng geprüft.
- Makrozyklen dürfen außerhalb der Saison liegen; Geschwisterzyklen auf jeder Ebene dürfen sich nicht überschneiden.
- MESO liegt innerhalb von MACRO. MICRO ist eine vollständige ISO-Woche von Montag bis Sonntag und liegt innerhalb von MESO.
- Rekursive Löschungen sind keine Clientoperation: Gruppe/Saison und abhängige Nachfahren werden serverseitig kontrolliert, mit sichtbarer Bestätigung für den betroffenen Umfang.
- Alle Query- und Mutationpfade prüfen Membership und `organizationId` an jedem übergebenen Knoten. Ein Client darf keine Gruppe mit fremdem Parent oder Organisations-ID verbinden.

Die Jahresgruppe selbst ist die Mitgliederliste dieser Saison. Eine separate Saison-Entität bleibt als Wurzel des Planungsbaums bestehen. Ein späteres Aufteilen von Gruppe und Saison kann dadurch erfolgen, ohne die Planungsknoten umzudeuten.

## CRUD und Lebenszyklus

- Gruppe: anlegen, umbenennen, Jahresgruppe übernehmen, Mitglieder bearbeiten und löschen. Eine Gruppe mit Planungsinhalten kann nicht still gelöscht werden.
- Saison/Zyklus/Woche/Training: erstellen, lesen, bearbeiten, löschen mit Auswirkungen auf Nachfahren explizit anzeigen.
- Datumsänderung eines übergeordneten Zyklus darf Kinder nicht still aus dem Zeitfenster schieben. Mutation entweder mit nachvollziehbarer Anpassung der Nachfahren bestätigen oder mit konkretem Konflikt ablehnen.
- Gleichzeitige Änderungen verwenden `updatedAt`/Revision und weisen veraltete Bearbeitungen ab; kein stilles Überschreiben des Planungsbaums.
- Kein Druck, Export, Trainingsgruppenmanagement für Coaches außerhalb ihrer Membership oder Vorlagenkatalog im ersten Release.

## Slice-Reihenfolge

1. **Gruppe und Mitglieder (umgesetzt)**: Jahresgruppe anlegen/bearbeiten/löschen, Mehrfachzuordnung und Mitgliederverwaltung.
2. **Jahresübernahme (umgesetzt)**: neue Gruppe samt Saison fürs aktuelle oder nächste Jahr erzeugen und Mitglieder kopieren.
3. **Saison, Makro, Meso und Mikro**: umgesetzt mit Datums-CRUD, URL-ausgewähltem Knoten, automatischer Periodisierung aus Highlights, eigener Wizard-Unterseite, Zeitachsen-Vorschau, kompletter Hierarchieerzeugung, Kalenderwochenprüfung, Jahreswechsel und geschütztem Ersetzen/Löschen.
4. **Trainingseinheiten**: CRUD innerhalb Mikrozyklus, Datum/Dauer/Inhalt validieren.
5. **Planungsqualität**: Konflikt- und Revisionstests, Tastatur-/Responsive-Prüfung aller betroffenen Ebenen.
6. **Legacy-Abgleich**: `TrainingPlanningProject.snapshot` und alte Trainingsmodelle nur gegen isolierte Kopie inventarisieren; explizite Feldzuordnung und Archivbeleg, keine automatische Übernahme in die neue Hierarchie.

Für die nächsten Planungsschritte gelten die [Slices und Streamline-Gates](TRAININGSPLANUNG_SLICES.md).

## Gate vor Implementierung

- Fachlich: Gruppenzuordnung, Saisonkopie, saisonale Mitglieder und Organisationsgrenzen an Beispielen bestätigen.
- Modell: Convex-Validatoren und Mutationen lassen Cross-Organization-IDs, falsche Ebenen, invalid dates, fehlende Wochenstarts, Doppelwochen und Orphans zuverlässig scheitern.
- UX: jede Ebene hat einen klaren Kontext, knappe Liste, eindeutige Primäraktion und einen nachvollziehbaren Zurückpfad. Keine Tabellen-/Formularüberladung.
- Accessibility: Tastaturbedienbare Baum-/Listenaktionen, sichtbarer Fokus, Checkboxen für Gruppen-/Saisonmehrfachauswahl; Radio nur für eine exklusive Wahl.
- Migration: Legacy-Snapshots bleiben unangetastet, bis ein Dry Run und Daten-Erhalt-Gate bestanden sind.
- Qualität: Lint, TypeScript-Build, Logik-/Edge-Tests und Browser-Flows pro Slice; visuelle Prüfung bei schmaler, mittlerer und großer Breite.

## Offene Produktentscheidungen vor späteren Slices

Jede Trainingsgruppe ist einer Jahresgruppe zugeordnet und enthält eine Saison-Entität. Noch offen bleiben die minimale Eingabe einer nutzbaren Trainingseinheit und ob Trainingszeit dafür erforderlich ist. Sobald Daten aus der Altplanung vorliegen, konkrete Beispiele vor einem weitergehenden Inhaltsmodell prüfen.
