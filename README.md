# Willkommen

Dieses Dokument wird dich durch den Prozess führen, das NextJS-Projekt auf deinem Windows-Computer einzurichten und auszuführen.

## Inhaltsverzeichnis

- [Willkommen](#willkommen)
  - [Inhaltsverzeichnis](#inhaltsverzeichnis)
    - [Visual Studio Code installieren](#visual-studio-code-installieren)
    - [Node.js installieren](#nodejs-installieren)
    - [Git installieren](#git-installieren)
    - [Projekt klonen](#projekt-klonen)
    - [pnpm installieren](#pnpm-installieren)
    - [Projektabhängigkeiten installieren](#projektabhängigkeiten-installieren)
    - [`.env`-Datei einrichten](#env-datei-einrichten)
    - [Projekt starten](#projekt-starten)
    - [Datenbank betrachten und ändern](#datenbank-betrachten-und-ändern)

### Visual Studio Code installieren

Visual Studio Code ist ein beliebter Code-Editor, der das Arbeiten an diesem Projekt erleichtert.

1. Gehe zur [VS Code Downloadseite](https://code.visualstudio.com/Download) und lade die Windows-Version herunter.
2. Führe die heruntergeladene Datei aus und folge den Installationsanweisungen.
3. Nach der Installation, öffne VS Code und melde dich mit deinem GitHub-Konto an, um die Einstellungssynchronisation zu nutzen.

### Node.js installieren

Node.js wird benötigt, um JavaScript außerhalb des Browsers auszuführen. Es enthält auch npm, ein Paketmanager, den wir später benötigen.

1. Gehe zur [Node.js Downloadseite](https://nodejs.org/de/download/) und lade die Windows-Version herunter.
2. Führe die heruntergeladene Datei aus und folge den Installationsanweisungen.

### Git installieren

Git wird verwendet, um das Projekt von GitHub zu klonen und mit der Versionierung zu arbeiten.

1. Lade Git von der [offiziellen Webseite](https://git-scm.com/download/win) herunter.
2. Führe die heruntergeladene Datei aus und folge den Installationsanweisungen.

### Projekt klonen

Das Klonen des Projekts kopiert alle notwendigen Dateien auf deinen Computer.

1. Erstelle einen Projekt-Ordner in dem zukünftig alle deine Projekte gespeichert werden, z.B. C:\Projekte
2. Öffne VS Code und wechsle zum gerade angelegten Ordner.
3. Öffne das Terminal (Ansicht -> Terminal).
4. Gib `git clone https://github.com/quantal-quetzal/lifesaving.team.git` ein und drücke Enter.

### pnpm installieren

Wir benutzen das vorhin, zusammen mit Node.js installierte npm um "pnpm" einen verbesserten Paketmanager zu installieren. `-g` bedeutet dass pnpm global im System, und nicht nur in diesem Ordner installiert wird. Das erleichtert das Arbeiten damit. pnpm wird benutzt um benötigte Softwarebibliotheken herunterzuladen und verschiedene Skripte auszuführen, zum Beispiel um die Anwendung auf dem eigenen Computer zu starten ([siehe hier](#projekt-starten)) oder die Datenbank zu inspizieren ([siehe hier](#datenbank-betrachten-und-ändern))

1. Öffne das Terminal in VS Code.
2. Gib `npm install -g pnpm` ein und drücke Enter.

### Projektabhängigkeiten installieren

Projektabhängigkeiten sind zusätzliche Codepakete, die das Projekt benötigt, um zu funktionieren.

1. Öffne VS Code erneut, **dieses Mal aber im Ordner, der beim Klonen angelegt wurde, also z.B. C:\Projekte\lifesaving.team**.
2. Öffne das Terminal.
3. Gib `pnpm install` ein und drücke Enter.

### `.env`-Datei einrichten

Die `.env`-Datei enthält Konfigurationseinstellungen und Passwörter, die das Projekt benötigt, um richtig zu funktionieren.

1. Lade die `.env`-Datei aus Google Drive herunter.
2. Platziere die Datei im Hauptverzeichnis (z.B. C:\Projekte\lifesaving.team) deines Projekts.

### Projekt starten

Jetzt ist alles bereit, um das Projekt zu starten und auf deinem Computer anzusehen!

1. Im Terminal, gib `pnpm dev` ein und drücke Enter.
2. Öffne deinen Browser und gehe zu `http://localhost:3000`.

### Datenbank betrachten und ändern

1. Im Terminal, gib `pnpm prisma studio` ein und drücke Enter.

## Trainingsplanung

Die bisherige Einheitenoberfläche ist durch die Trainingsplanung innerhalb der jeweiligen Trainingsgruppe ersetzt. Ein Vorhaben mit seinen Zyklen und Einheiten wird als versionierter Planungssnapshot in der Datenbank gespeichert. Zugriff und Änderungen sind auf die Organisation der Trainingsgruppe begrenzt; konkurrierende Änderungen werden abgewiesen, und ein nicht gespeicherter Entwurf kann als JSON gesichert werden. Die frühere Gruppen- und Einheitenstruktur bleibt in der Datenbank erhalten, wird aber nicht automatisch in Planungen umgewandelt.

Für die Übernahme aus der bisherigen Trainingswerkstatt das Vorhaben dort als JSON sichern und in der Zielgruppe über „JSON importieren“ einlesen. Auch ein JSON-Array aus einem Convex-Export kann eingelesen werden; Zugangsschlüssel und Exportmetadaten werden beim Import nicht übernommen. Solche Exportdateien können dennoch sensible Daten enthalten und gehören nicht ins Repository. Das bisherige Browser-LocalStorage ist wegen der unterschiedlichen Website-Adressen nicht direkt lesbar; lokal gemerkte, nicht im Plan bestätigte Interpretationen werden nicht automatisch übertragen.

### Datenbankänderung und Prüfung

Vor dem Betrieb muss die additive SQL-Datei `prisma/sql/20261222_training_planning.sql` nach Sicherung und Prüfung auf die richtige CockroachDB-Datenbank angewendet werden. Das Projekt hat bislang keine Prisma-Migrationshistorie; die SQL-Datei wird daher nicht ungeprüft als erste Prisma-Migration ausgeführt. Danach Prisma Client mit `pnpm exec prisma generate` erzeugen und die Anwendung regulär bauen. Die SQL-Datei entfernt keine vorhandenen Tabellen oder Datensätze.

Für die isolierten Planungstests sind Node.js und die installierten Abhängigkeiten nötig. Ohne echte Datenbankverbindung:

```sh
SKIP_ENV_VALIDATION=1 DATABASE_URL=postgresql://test:test@localhost:5432/test pnpm test:planning
```
