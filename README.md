# lifesaving.team

Web-Anwendung für die organisatorische Arbeit im Rettungssport. Sie verbindet
Vereinsverwaltung und Trainingsplanung in einem mandantenfähigen System.

## Projektumfang

- Organisationen, Mitgliedschaften, Rollen und Einladungen
- Athlet:innen, Kader und organisationsbezogene Daten
- Trainingsplanung mit versionierten Planungsständen sowie JSON-Import und -Export
- Zugriffsprüfungen auf Organisations- und Gruppenebene

Die bestehende Anwendung basiert auf Next.js, TypeScript, React, tRPC und Prisma
mit einer PostgreSQL-kompatiblen Datenbank. Die Datenbank- und
Migrationsunterlagen dokumentieren offene Fragen für einen späteren Umbau.
Der Standardbranch enthält die bestehende Anwendung; ein ausführbarer Rebuild
ist dort nicht enthalten.

Dieses Repository zeigt den Quellcode und enthält keine Demo-Zugangsdaten oder
Beispieldaten. Tests und Migrationen nur gegen eine isolierte
Entwicklungsdatenbank ausführen. Echte Nutzerdaten, Exporte und Zugangsdaten
gehören nicht ins Repository.

## Lokal starten

Voraussetzungen: Node.js gemäß `package.json`, pnpm und eine eigene isolierte
Entwicklungsdatenbank für datenbankabhängige Funktionen.

```sh
pnpm install
cp .env.example .env
```

`.env.example` enthält nur die benötigten Variablennamen und Platzhalter. Trage
in `.env` ausschließlich eigene Entwicklungszugänge ein. Die Datei wird nicht
versioniert.

```sh
pnpm dev
```

Die Anwendung läuft dann unter `http://localhost:3000`.

Die Planungstests verwenden eine nicht erreichbare lokale Testdatenbank-URL und
benötigen keine echten Datenbankzugänge:

```sh
SKIP_ENV_VALIDATION=1 DATABASE_URL=postgresql://test:test@localhost:5432/test pnpm test:planning
```

## Trainingsplanung

Trainingsvorhaben werden als versionierte Planungsstände mit Zyklen und Einheiten
in der Datenbank gespeichert. Änderungen sind auf die Organisation der
Trainingsgruppe beschränkt; konkurrierende Änderungen werden abgewiesen. Ein
nicht gespeicherter Entwurf kann als JSON gesichert und in einer Zielgruppe
importiert werden. Exportdateien können personenbezogene Daten enthalten und
gehören nicht in Git.

Die SQL-Datei `prisma/sql/20261222_training_planning.sql` ist eine additive
Datenbankänderung. Vor der Anwendung müssen Zielsystem und Sicherung geprüft
werden. Das Projekt hat keine Prisma-Migrationshistorie; die SQL-Datei darf
nicht ungeprüft als erste Prisma-Migration ausgeführt werden.

## Architektur und Lizenz

`docs/REBUILD_SPEC.md` dokumentiert eine Architekturuntersuchung für einen
möglichen späteren Umbau. Sie beschreibt Planungen und offene Entscheidungen,
nicht den implementierten Stand des Standardbranches.

Das Repository enthält keine Lizenz. Die öffentliche Sichtbarkeit dient der
Projektansicht und Bewerbung; sie erteilt keine pauschale Erlaubnis zur
Weiterverwendung des Codes.
