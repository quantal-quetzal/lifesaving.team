# Trainingsgruppen und Trainingsplanung

**Status:** Gruppen, Mitglieder und die Planungs-Hierarchie Saison → Makro → Meso → Mikro sind in der Rebuild-App umgesetzt. Die Saison wird aus Hauptwettkämpfen automatisch periodisiert; ein URL-adressierbarer Editor mit Live-Vorschau prüft und übernimmt Makro-, Meso- und Mikrozyklen gemeinsam. Trainingsinhalte unterhalb der Planwoche bleiben ein eigener Folge-Slice. Legacy-Planungsdaten bleiben bis zur gesonderten Mappingentscheidung unverändert archiviert.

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

Unter dem Gruppentitel steht die Saisonplanung. Die aufklappbare Mitgliederliste darunter zeigt die Anzahl auch im geschlossenen Zustand. Dort lassen sich Mitglieder hinzufügen und entfernen. Das Entfernen aus einer Gruppe lässt Profile und Pläne bestehen.

Eine neue Gruppe erzeugt im Datenmodell zugleich eine Saison-Entität. Das Jahr bleibt in der Gruppenoberfläche, damit die Bedienung dem Kader folgt. **In {Jahr} übernehmen** erzeugt eine neue Jahresgruppe samt Saison und kopiert die Mitglieder. Die neue Gruppe ist danach unabhängig; spätere Änderungen an einer Jahresgruppe schreiben andere Jahre nicht um. Die Standardansicht bleibt beim aktuellen Jahr, ein Archiv-Schalter ist nicht nötig.

### Navigation durch Planung

Die globale Navigation führt über „Trainingsgruppen“ in den Arbeitsbereich der Gruppe. Auf Mobilgeräten und am Desktop gilt derselbe Ablauf.

- **Lesen** – Die Saison zeigt Zeitraum und Dauer. Pro Makro nennt eine Zeile den Hauptwettkampf, das Datum und die Phasen mit ihrer Dauer. Der Zeilenkopf öffnet das Makro, ein Phasenfeld direkt die zugehörigen Wochen. Die Auswahl wird über `plan` in der URL erhalten.
- **Navigieren** – Der anklickbare Pfad führt zu jeder übergeordneten Ebene. Die Pfeile wechseln chronologisch auf derselben Ebene, auch über Phasengrenzen hinweg.
- **Planen** – „Saison planen“ und „Saison bearbeiten“ öffnen denselben Editor. Saisonbeginn und Wettkampfdaten genügen. Namen und Profil sind optional. Die Vorschau aktualisiert sich direkt und verwendet dieselbe Komponente wie die gespeicherte Saison. Alte Links mit `wizardStep=review` öffnen ebenfalls diesen Editor. Eingaben bleiben bis zum Speichern lokal.
- **Detaillieren** – Das Aktionsmenü erlaubt die manuelle Anlage eines Makros in einem freien Zeitraum. Unterzyklen erhalten den ersten passenden freien Zeitraum als Vorschlag. Für eine Woche genügt die Wahl eines Tages. Der Editor berechnet Montag und Sonntag.
- **Ändern und Löschen** – Zeilenaktionen liegen im gemeinsamen Drei-Punkte-Menü. Vor dem Löschen werden die Folgen angezeigt. Bei einem automatisch erzeugten Makro entfällt auch der zugehörige Hauptwettkampf. Nach dem Löschen öffnet sich die übergeordnete Ebene.
- Die Geschäftslogik liegt rein und testbar in `apps/rebuild/src/features/training/seasonPeriodization.ts` und folgt `docs/TRAININGSPLANUNG_KONZEPT.md`: Start auf Montag normalisieren, Highlights nach Kalenderwoche sortieren, einen Makrozyklus pro Highlight anlegen, Übergänge bei engem Abstand kürzen und mindestens vier Wochen je Makrozyklus sicherstellen. Jeder Makrozyklus erhält eine Meso-Aufteilung einschließlich genau einer WZ im Highlight-Fenster; jede Meso-Aufteilung besteht aus vollständigen ISO-Planwochen. Sommer-/Jahresgrenzen sind kalenderbasiert und timezonefrei.
- Die Übernahme ist eine einzelne Convex-Mutation mit Membership- und Revisionsprüfung. Bestehende Nachfahren werden nur nach expliziter Bestätigung ersetzt; Highlights und generierte Makro-, Meso- und Mikrozyklen werden atomar gespeichert.
- Makrodetail zeigt Mesozyklen als geordnete Liste/Timeline.
- Das Mesodetail zeigt Kalenderwochen und ihre Datumsbereiche. Wochenziele und Einheiten folgen später.
- Das Mikrodetail zeigt Montag bis Sonntag mit markiertem Wettkampftag.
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
3. **Saison, Makro, Meso und Mikro**: umgesetzt mit Datums-CRUD, URL-ausgewähltem Knoten, automatischer Periodisierung aus Highlights, Live-Vorschau im Saisoneditor, kompletter Hierarchieerzeugung, Kalenderwochenprüfung, Jahreswechsel und geschütztem Ersetzen/Löschen.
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
