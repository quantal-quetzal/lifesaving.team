
# Willkommen in Deinem NextJS-Projekt!

Dieses Dokument wird dich durch den Prozess führen, das NextJS-Projekt auf deinem Windows-Computer einzurichten und auszuführen.

## Inhaltsverzeichnis
- [Willkommen in Deinem NextJS-Projekt!](#willkommen-in-deinem-nextjs-projekt)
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
