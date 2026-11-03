export type AnswerKey = "a" | "b" | "c";
export type QuizQuestion = {
  id: string;
  question: string;
  answers: Record<AnswerKey, string>;
  correct: AnswerKey;
  explanation: string;
  source: { label: string; href: string };
};

const instruction = (section: string, page: number) => ({
  label: `Kampfrichteranweisung 2025, ${section}`,
  href: `https://www.dlrg.de/fileadmin/user_upload/DLRG.de/Fuer-Mitglieder/AA_DLRG2019/Rettungssport/kampfrichter/dlrg-rettungssport-kampfrichter-anweisung-2025.pdf#page=${page}`,
});
const rule = (section: string, page: number) => ({
  label: `Regelwerk 2024, ${section}`,
  href: `https://www.dlrg.de/fileadmin/user_upload/DLRG.de/Fuer-Mitglieder/AA_DLRG2019/Rettungssport/Ueber_den_Rettungssport/Regelwerk_2024/Regelwerk-Rettungssport-2024_Pool-Mehrkampf-Meisterschaften.pdf#page=${page}`,
});
const clarification = (section: string, page = 1) => ({
  label: `Klarstellungen 2025, ${section}`,
  href: `/documents/kari/klarstellungen-regelwerk-2025.pdf#page=${page}`,
});
const fins = {
  label: "Merkblatt Sport-03-23, Wettkampfflossen",
  href: "/documents/kari/merkblatt-sport-03-23-flossen.pdf",
};

// Answers and explanations are phrased for F1 practice; they are not verbatim quotations.
export const questions: QuizQuestion[] = [
  {
    id: "zeit-start",
    question: "Du bist Zeitnehmer. Wann startest und stoppst du deine Uhr?",
    answers: {
      a: "Beim Startsignal und wenn der Sportler seine Disziplin beendet hat.",
      b: "Beim langen Pfiff und beim letzten Staffelwechsel.",
      c: "Beim Startkommando und sobald der Sportler die Ziellinie sieht.",
    },
    correct: "a",
    explanation:
      "Die Uhr wird mit dem Startsignal gestartet und beim Beenden der Disziplin auf der eigenen Bahn gestoppt.",
    source: instruction("9.3 Zeitnehmer", 14),
  },
  {
    id: "zeit-notieren",
    question: "Du hast 1:05,22 gestoppt. Was trägst du als Zeitnehmer ein?",
    answers: {
      a: "1:05,2, auf Zehntel gerundet.",
      b: "1:05,22 und zeichne die Zeit auf der Startkarte ab.",
      c: "1:06, auf volle Sekunden gerundet.",
    },
    correct: "b",
    explanation:
      "Handzeiten werden in Minuten, Sekunden, Zehntel- und Hundertstelsekunden notiert und abgezeichnet.",
    source: instruction("9.3 Zeitnehmer", 14),
  },
  {
    id: "zeit-reset",
    question:
      "Wann stellst du als Zeitnehmer die Uhr für den nächsten Lauf auf null?",
    answers: {
      a: "Sofort nach dem Zielanschlag, bevor die Zeit notiert wurde.",
      b: "Bei den kurzen Pfiffen der Wettkampfleitung; danach gibst du ein Bereitschaftszeichen.",
      c: "Erst nach dem Startsignal des nächsten Laufs.",
    },
    correct: "b",
    explanation:
      "Die kurzen Pfiffe sind das Zeichen, die Uhr zurückzustellen und der Wettkampfleitung die Bereitschaft zu signalisieren.",
    source: instruction("9.3 Zeitnehmer", 14),
  },
  {
    id: "zeit-identitaet",
    question: "Was überprüfst du als Zeitnehmer vor dem Start auf deiner Bahn?",
    answers: {
      a: "Die Namen der startenden Rettungssportler.",
      b: "Die Ergebnisse aller anderen Bahnen.",
      c: "Die Auswertung des letzten Wettkampftags.",
    },
    correct: "a",
    explanation:
      "Zur Aufgabe der Zeitnehmer gehört die Überprüfung der Namen der auf ihren Bahnen startenden Sportler.",
    source: instruction("9.3 Zeitnehmer", 14),
  },
  {
    id: "zeit-abweichung",
    question:
      "Die automatische Zeit weicht wesentlich von deiner Handzeit ab. Was tust du?",
    answers: {
      a: "Du änderst die automatische Zeit selbst.",
      b: "Du meldest die Abweichung einem Zeitnehmerobmann.",
      c: "Du löschst deine Handzeit.",
    },
    correct: "b",
    explanation:
      "Wesentliche Abweichungen der automatischen Zeit von der Handzeit werden einem Zeitnehmerobmann gemeldet.",
    source: instruction("9.3 Zeitnehmer", 14),
  },
  {
    id: "meldung",
    question:
      "Du beobachtest als Wenderichter einen möglichen Regelverstoß. Was tust du?",
    answers: {
      a: "Ich disqualifiziere die Mannschaft sofort selbst.",
      b: "Ich beschreibe den Verstoß und den Verursacher auf einer Fehlermeldekarte und leite sie umgehend an die Wettkampfleitung weiter.",
      c: "Ich warte bis zur Siegerehrung und informiere nur den Trainer.",
    },
    correct: "b",
    explanation:
      "Wenderichter dokumentieren ihre Beobachtung und leiten die Fehlermeldekarte an die Wettkampfleitung weiter. Über Sanktionen entscheidet die Wettkampfleitung.",
    source: instruction("9.4 Wenderichter", 15),
  },
  {
    id: "zielrichter",
    question: "Worauf stützt du als Zielrichter die Zieleinlaufkarte?",
    answers: {
      a: "Auf eigene Beobachtungen der Reihenfolge im Ziel.",
      b: "Auf die laut zugerufenen Zeiten der Trainer.",
      c: "Auf die Startreihenfolge.",
    },
    correct: "a",
    explanation:
      "Zielrichter notieren den Zieleinlauf ausschließlich aufgrund eigener Beobachtungen und nehmen während dieses Einsatzes keine anderen Aufgaben wahr.",
    source: instruction("9.5 Zielrichter", 15),
  },
  {
    id: "neutralitaet",
    question:
      "Ein Mitglied deiner eigenen Gliederung startet auf deiner Bahn. Wie beurteilst du den Lauf?",
    answers: {
      a: "Nach denselben Regeln und ebenso objektiv wie alle anderen Läufe.",
      b: "Bei Fehlern großzügiger, weil ihr derselben Gliederung angehört.",
      c: "Nach den Zurufen der eigenen Mannschaft.",
    },
    correct: "a",
    explanation:
      "Kampfrichter sind zu Objektivität und Neutralität verpflichtet und üben ihr Amt unbeeinflusst aus.",
    source: instruction("2.1 Aufgaben und Pflichten", 6),
  },
  {
    id: "besprechung",
    question:
      "Du bist als Kampfrichter eingesetzt. Was gilt für die Kampfrichterbesprechung?",
    answers: {
      a: "Die Teilnahme ist für Kampfrichter verpflichtend.",
      b: "Sie ist nur für Schwimmrichter verpflichtend.",
      c: "Sie ersetzt die Beobachtung der eigenen Bahn.",
    },
    correct: "a",
    explanation:
      "Mitglieder von Schiedsgericht, Wettkampfleitung und Kampfgericht müssen an der Kampfrichterbesprechung teilnehmen.",
    source: instruction("2.3 Aufgaben und Pflichten", 6),
  },
  {
    id: "ablösung-block",
    question:
      "Du beobachtest eine Staffelablösung vom Startblock. Was muss bis zum Anschlag der ankommenden Person den Block berühren?",
    answers: {
      a: "Mindestens ein Teil eines Fußes oder einer angelegten Flosse der folgenden Person.",
      b: "Beide Hände der folgenden Person.",
      c: "Der Kopf der folgenden Person.",
    },
    correct: "a",
    explanation:
      "Bei einer Ablösung vom Startblock oder Beckenrand muss mindestens ein Teil eines Fußes bzw. einer angelegten Flosse bis zum Anschlag Kontakt halten.",
    source: clarification("1.3 Staffelablösung"),
  },
  {
    id: "ablösung-wasser",
    question:
      "Bei einem Wechsel an der Beckenwand wartet der nächste Staffelteilnehmer im Wasser. Was beobachtest du bis zum Anschlag?",
    answers: {
      a: "Mindestens eine Hand berührt Beckenwand oder Startblock.",
      b: "Beide Hände müssen den Boden berühren.",
      c: "Der Sportler muss bereits von der Wand abgestoßen sein.",
    },
    correct: "a",
    explanation:
      "Bei der Ablösung an der Wand hält der folgende Sportler im Wasser mindestens eine Hand an Wand oder Startblock bis zum Anschlag.",
    source: rule("1.3 Staffelablösung", 26),
  },
  {
    id: "abstand",
    question:
      "Ein Staffelteilnehmer kann nach seiner Teilstrecke das Becken auf der Zielseite nicht verlassen. Was gilt?",
    answers: {
      a: "Er bleibt direkt an der Wand und hält sich dort fest.",
      b: "Er hält deutlichen Abstand zur Wand, ungefähr 3 bis 5 Meter.",
      c: "Er schwimmt in eine andere Bahn.",
    },
    correct: "b",
    explanation:
      "Wer das Becken nicht verlassen kann, muss auf der Zielanschlagsseite deutlichen Abstand zur Beckenwand halten.",
    source: clarification("1.3 Staffelablösung"),
  },
  {
    id: "ruecken-armzug",
    question:
      "Bei Rückenlage ohne Armtätigkeit stößt sich ein Sportler nach einer Wende ab. Wann ist ein Armzug erlaubt?",
    answers: {
      a: "Zu jedem beliebigen Zeitpunkt der Strecke.",
      b: "Direkt nach dem Abstoßen bzw. dem Durchbrechen der Wasseroberfläche mit dem Kopf.",
      c: "Erst unmittelbar vor dem Zielanschlag.",
    },
    correct: "b",
    explanation:
      "Die Klarstellung präzisiert: Direkt nach dem Abstoßen bzw. dem Durchbrechen der Wasseroberfläche mit dem Kopf ist ein Armzug erlaubt.",
    source: clarification("1.7.3 Rückenlage ohne Armtätigkeit"),
  },
  {
    id: "ruecken-lage",
    question:
      "Was kontrollierst du bei Rückenlage ohne Armtätigkeit hinsichtlich der Körperlage?",
    answers: {
      a: "Die Schultern dürfen höchstens 90 Grad zur Seite gedreht sein.",
      b: "Die Schultern müssen jederzeit vollständig unter Wasser sein.",
      c: "Der Sportler darf sich beliebig auf den Bauch drehen.",
    },
    correct: "a",
    explanation:
      "Die Schultern dürfen bei Rückenlage höchstens 90 Grad zur Seite gedreht sein; die Rückenlage darf bis zum Anschlag nicht verlassen werden.",
    source: rule("1.7.3 Rückenlage ohne Armtätigkeit", 28),
  },
  {
    id: "hindernis",
    question:
      "Bei der Hindernisstaffel stößt sich ein Sportler beim Untertauchen eines Hindernisses vom Beckenboden ab. Was gilt?",
    answers: {
      a: "Das Abstoßen beim Untertauchen des Hindernisses ist erlaubt.",
      b: "Jede Berührung des Beckenbodens führt automatisch zur Disqualifikation.",
      c: "Das Abstoßen ist nur nach dem Zielanschlag erlaubt.",
    },
    correct: "a",
    explanation:
      "Beim Untertauchen des Hindernisses ist das Abstoßen vom Beckenboden erlaubt.",
    source: rule("3.2.2 Hindernisstaffel", 54),
  },
  {
    id: "puppenstaffel-wand",
    question:
      "Du beobachtest eine Puppenstaffel: Was gilt für den nächsten Schwimmer bei einem Wechsel an der Beckenwand?",
    answers: {
      a: "Er hält bis zum Anschlag mindestens eine Hand an Beckenrand oder Startblock.",
      b: "Er muss schon vor dem Anschlag zur Bahnmitte schwimmen.",
      c: "Er muss beide Hände von der Wand lösen, bevor der Vorgänger ankommt.",
    },
    correct: "a",
    explanation:
      "Bei einem Wandwechsel hält sich der nachfolgende Rettungssportler bis zum Anschlag an Beckenrand oder Startblock fest.",
    source: rule("3.4.2 Puppenstaffel", 57),
  },
  {
    id: "puppenstaffel-zone",
    question:
      "Wo erfolgen bei der 4 × 25 m Puppenstaffel auf einer 50-m-Bahn der erste und dritte Wechsel?",
    answers: {
      a: "Durch Puppenübergabe in der markierten Wechselzone.",
      b: "Immer an einer Beckenwand.",
      c: "An einer beliebigen Stelle der Bahn.",
    },
    correct: "a",
    explanation:
      "Auf der 50-m-Bahn erfolgen diese Wechsel durch Übergabe in der markierten Wechselzone. Beide Beteiligten müssen dabei mit einer Hand Kontakt zur Puppe haben.",
    source: rule("3.4.2 Puppenstaffel", 58),
  },
  {
    id: "puppe-kontakt",
    question:
      "Was muss bei jeder Übergabe der Puppe in der 4 × 25 m Puppenstaffel mindestens gewährleistet sein?",
    answers: {
      a: "Mindestens ein Sportler muss ständig mit mindestens einer Hand Kontakt zur Puppe halten.",
      b: "Die Puppe darf zwischen den Sportlern frei durchs Wasser geworfen werden.",
      c: "Kontakt zur Puppe ist nur nach Verlassen der Wechselzone erforderlich.",
    },
    correct: "a",
    explanation:
      "Vor, während und nach der Übergabe muss mindestens ein Rettungssportler mit mindestens einer Hand Kontakt zur Puppe halten. Bei einem Wechsel in der Wechselzone auf einer 50-m-Bahn müssen beide Beteiligten während des Wechsels mit einer Hand Kontakt haben.",
    source: rule("3.4.2 Puppenstaffel", 57),
  },
  {
    id: "puppe-schieben",
    question:
      "Wann gilt eine Puppe beim Schleppen außerhalb von Bereichen mit Sonderregeln als geschoben?",
    answers: {
      a: "Wenn irgendein Teil ihres Kopfes vor dem Kopf des Rettungssportlers liegt.",
      b: "Immer, wenn ihr Kopf über Wasser ist.",
      c: "Nur, wenn sie mit zwei Händen gehalten wird.",
    },
    correct: "a",
    explanation:
      "Die Klarstellung beschreibt Schieben so, dass ein Teil des Puppenkopfes vor dem Kopf des Rettungssportlers liegt. Beachte die Sonderregeln für Wechselbereiche.",
    source: clarification("1.6 Rettungspuppe"),
  },
  {
    id: "gurt-wechsel",
    question:
      "Wie erfolgt der Wechsel bei der 4 × 25 m Gurtretterstaffel auf einer 50-m-Bahn?",
    answers: {
      a: "Durch Übergabe und Übernahme des Gurtretters in der markierten Wechselzone.",
      b: "Durch Werfen des Gurtretters über die Bahnleine.",
      c: "Ausschließlich an der Beckenwand.",
    },
    correct: "a",
    explanation:
      "Auf der 50-m-Bahn erfolgt die Übergabe des Gurtretters in der gekennzeichneten Wechselzone.",
    source: rule("3.5.2 Gurtretterstaffel", 59),
  },
  {
    id: "gurt-wende",
    question:
      "Bei der 4 × 50 m Gurtretterstaffel auf einer 25-m-Bahn ist die Leine des vierten Schwimmers während der Wende kurz nicht gespannt. Was gilt?",
    answers: {
      a: "Dieser Umstand wird während der Wende nicht geahndet.",
      b: "Jede Entspannung der Leine während der Wende führt zur Disqualifikation.",
      c: "Der vierte Schwimmer darf den Gurtretter deshalb dauerhaft loslassen.",
    },
    correct: "a",
    explanation:
      "Die Klarstellung nimmt die nicht vollständig ausgelegte oder nicht gespannte Leine während der Wende von der Ahndung aus. Die Pflicht zum Kontakt mit dem Gurtretter bleibt bestehen.",
    source: clarification("3.6 Gurtretterstaffel", 2),
  },
  {
    id: "rettungsstaffel-aufnahme",
    question:
      "Bei der 4 × 50 m Rettungsstaffel beträgt die Wassertiefe höchstens 3 m. Wann darf der dritte Schwimmer die Wand verlassen?",
    answers: {
      a: "Wenn der Kopf der Puppe die Wasseroberfläche durchbrochen hat.",
      b: "Sobald der zweite Schwimmer gestartet ist.",
      c: "Erst nach dem Zielanschlag des vierten Schwimmers.",
    },
    correct: "a",
    explanation:
      "Der dritte Schwimmer hält sich bis zum Durchbrechen der Wasseroberfläche durch den Puppenkopf fest. Bei mehr als 3 m Wassertiefe gilt eine Sonderregelung.",
    source: rule("3.8.2 Rettungsstaffel", 65),
  },
  {
    id: "rettungsstaffel-tief",
    question:
      "Bei der 4 × 50 m Rettungsstaffel ist das Becken mehr als 3 m tief. Wie wartet der dritte Schwimmer?",
    answers: {
      a: "Mit einer Hand an Wand oder Startblock und mit der anderen die Puppe haltend auf den Anschlag des zweiten Schwimmers.",
      b: "Ohne Puppe am Beckenboden.",
      c: "Auf dem Startblock bis zum Anschlag des vierten Schwimmers.",
    },
    correct: "a",
    explanation:
      "Bei mehr als 3 m Wassertiefe hält der dritte Schwimmer die Puppe bereits und wartet mit der anderen Hand am Beckenrand oder Startblock auf den Anschlag.",
    source: rule("3.8.2 Rettungsstaffel", 65),
  },
  {
    id: "puppe-wende",
    question:
      "Bei der 4 × 50 m Rettungsstaffel auf 25-m-Bahnen wendet ein Sportler mit Puppe. Was muss während der Wende erhalten bleiben?",
    answers: {
      a: "Ständiger Kontakt mit mindestens einer Hand zur Puppe.",
      b: "Kontakt beider Hände zur Bahnleine.",
      c: "Eine vollständig ausgestreckte Leine des Gurtretters.",
    },
    correct: "a",
    explanation:
      "Bei der Wende muss die Puppe bis zum Anschlag regelgerecht gehalten werden; auch danach muss mindestens eine Hand permanent Kontakt halten.",
    source: clarification("3.8 Rettungsstaffel", 2),
  },
  {
    id: "flossen-verlust",
    question:
      "Ein Sportler verliert während des Schwimmens eine Flosse. Was darf er tun?",
    answers: {
      a: "Die Flosse wieder anlegen oder die Disziplin ohne sie fortsetzen.",
      b: "Die Disziplin nur nach Austausch beider Flossen fortsetzen.",
      c: "Die Bahn verlassen und den Lauf von vorn starten.",
    },
    correct: "a",
    explanation:
      "Eine beim Schwimmen verlorene Flosse kann wieder angelegt werden; alternativ wird die Disziplin ohne sie fortgesetzt.",
    source: rule("1.7.2 Flossenschwimmen", 28),
  },
  {
    id: "flossen-ak12",
    question:
      "Du prüfst Flossen eines Sportlers, der im Wettkampfjahr 12 Jahre alt wird. Welche maximale Breite gilt?",
    answers: { a: "23 cm.", b: "30 cm.", c: "65 cm." },
    correct: "a",
    explanation:
      "Bis zum Alter von 12 Jahren beträgt die maximale Flossenbreite 23 cm; entscheidend ist das Geburtsjahr im Wettkampfjahr.",
    source: fins,
  },
  {
    id: "flossen-material",
    question:
      "Ein Sportler, der im Wettkampfjahr 11 Jahre alt wird, verwendet ein Flossenblatt aus Carbon. Was meldest du?",
    answers: {
      a: "Carbon ist für das Flossenblatt bis 12 Jahre nicht zugelassen.",
      b: "Carbon ist bis 12 Jahre ohne Einschränkung vorgeschrieben.",
      c: "Das Material ist nur für die Zeitnahme relevant.",
    },
    correct: "a",
    explanation:
      "Bis 12 Jahre sind Flossenblätter aus Fiberglas, Carbon und ähnlichem Material nicht erlaubt. Im Zweifel entscheidet das Schiedsgericht über die Zulassung.",
    source: fins,
  },
  {
    id: "flossen-13",
    question:
      "Ein Sportler, der im Wettkampfjahr 13 Jahre alt wird, verwendet Flossen, bei denen das Fußgelenk im angezogenen Zustand angewinkelt ist. Was gilt?",
    answers: {
      a: "Diese Flossen sind für 13- und 14-Jährige nicht erlaubt.",
      b: "Sie sind für 13- und 14-Jährige ausdrücklich vorgeschrieben.",
      c: "Sie sind für diese Altersgruppe unabhängig von ihrer Form immer erlaubt.",
    },
    correct: "a",
    explanation:
      "Für 13- und 14-Jährige sind Flossen mit im angezogenen Zustand angewinkeltem Fußgelenk nicht zugelassen.",
    source: fins,
  },
  {
    id: "event-hindernis-kopf",
    question:
      "Bei der Hindernisstaffel beobachtest du einen Sportler nach seinem Start. Was muss vor und hinter jedem Hindernis geschehen?",
    answers: {
      a: "Der Kopf muss mindestens einmal die Wasseroberfläche durchbrechen.",
      b: "Beide Hände müssen das Hindernis berühren.",
      c: "Der Sportler muss am Hindernis stehen bleiben.",
    },
    correct: "a",
    explanation:
      "Nach seinem Start muss der Sportler vor und hinter jedem Hindernis mindestens einmal mit dem Kopf die Wasseroberfläche durchbrechen.",
    source: rule("3.2.2 Hindernisstaffel", 54),
  },
  {
    id: "event-hindernis-korrektur",
    question:
      "Ein Sportler überschwimmt bei der Hindernisstaffel ein Hindernis, schwimmt zurück und untertaucht es anschließend. Wie ist das Überschwimmen zu behandeln?",
    answers: {
      a: "Das Überschwimmen wird durch das Zurückschwimmen und anschließende Untertauchen nicht geahndet.",
      b: "Es muss trotz Korrektur als nicht untertauchtes Hindernis geahndet werden.",
      c: "Der gesamte Lauf muss wiederholt werden.",
    },
    correct: "a",
    explanation:
      "Wer nach dem Überschwimmen über oder unter dem Hindernis zurückschwimmt und es anschließend untertaucht, kann ohne Ahndung dieses Verstoßes fortsetzen.",
    source: rule("3.2.2 Hindernisstaffel", 54),
  },
  {
    id: "event-hindernis-aufbau",
    question:
      "Wie viele Hindernisse pro Bahn sind für die Hindernisstaffel auf einer 50-m-Bahn vorgesehen?",
    answers: {
      a: "Zwei, jeweils 12,50 m von der nächsten Beckenwand entfernt.",
      b: "Eines genau an der 25-m-Markierung.",
      c: "Vier, jeweils an einer 10-m-Markierung.",
    },
    correct: "a",
    explanation:
      "Auf der 50-m-Bahn liegen zwei Hindernisse pro Bahn, jeweils 12,50 m von der Beckenwand und 25 m voneinander entfernt.",
    source: rule("3.2.1 Hindernisstaffel", 54),
  },
  {
    id: "event-ruecken-start",
    question:
      "Wie starten die vier Sportler bei der 4 × 25 m Staffel Rückenlage ohne Armtätigkeit?",
    answers: {
      a: "Alle starten aus dem Wasser.",
      b: "Alle starten vom Startblock.",
      c: "Die ersten beiden starten vom Startblock, die anderen aus dem Wasser.",
    },
    correct: "a",
    explanation:
      "Bei dieser Staffel starten alle vier Rettungssportler aus dem Wasser.",
    source: rule("3.3.2 Rückenlage ohne Armtätigkeit", 56),
  },
  {
    id: "event-puppe-start",
    question:
      "Wie hält der erste Sportler die Puppe beim Start der 4 × 25 m Puppenstaffel?",
    answers: {
      a: "Eine Hand hält Beckenrand oder Startblock, die andere die Puppe.",
      b: "Beide Hände halten den Startblock; die Puppe liegt auf dem Boden.",
      c: "Eine Hand hält eine Bahnleine, die andere den Gurtretter.",
    },
    correct: "a",
    explanation:
      "Der erste Sportler startet aus dem Wasser und hält mit einer Hand den Beckenrand oder Startblock und mit der anderen die Puppe.",
    source: rule("3.4.2 Puppenstaffel", 57),
  },
  {
    id: "event-puppe-start-5m",
    question:
      "Bei der Puppenstaffel startet der erste Sportler mit der Puppe. Wann muss sie spätestens in korrekter Schleppposition sein?",
    answers: {
      a: "Wenn der Kopf der Puppe die 5-m-Markierung erreicht.",
      b: "Erst beim Zielanschlag des vierten Sportlers.",
      c: "Wenn die Füße des Sportlers die 15-m-Markierung erreichen.",
    },
    correct: "a",
    explanation:
      "Nach dem Start ist die Puppe spätestens korrekt zu halten, wenn ihr Kopf die 5-m-Markierung erreicht.",
    source: rule("3.4.2 Puppenstaffel", 57),
  },
  {
    id: "event-puppe-wechsel-zone",
    question:
      "Welche Regel zum Schleppen gilt innerhalb des 5-m-Wechselbereichs der Puppenstaffel?",
    answers: {
      a: "Die Schleppkriterien gelten dort nicht, außer dem ständigen Kontakt zur Puppe.",
      b: "Die Puppe darf im Wechselbereich ohne Kontakt weitergeworfen werden.",
      c: "Die Puppe muss dort immer in der regulären Schleppposition gehalten werden.",
    },
    correct: "a",
    explanation:
      "Innerhalb des 5-m-Wechselbereichs gelten die Schleppkriterien für beide Beteiligten nicht; der permanente Kontakt zur Puppe bleibt erforderlich.",
    source: rule("3.4.2 Puppenstaffel", 57),
  },
  {
    id: "event-puppe-wechsel-nachschieben",
    question:
      "Darf der ankommende Sportler bei der Puppenstaffel den folgenden Sportler innerhalb des Wechselbereichs durch Nachschieben der Puppe unterstützen?",
    answers: {
      a: "Ja, innerhalb des Wechselbereichs ist diese Unterstützung erlaubt.",
      b: "Nein, das ist auch innerhalb des Wechselbereichs immer verboten.",
      c: "Ja, aber nur außerhalb des Wechselbereichs.",
    },
    correct: "a",
    explanation:
      "Das Regelwerk nennt das Nachschieben als Beispiel für erlaubte Unterstützung innerhalb des Wechselbereichs bzw. der Wechselzone.",
    source: rule("3.4.2 Puppenstaffel", 58),
  },
  {
    id: "event-puppe-zone-kontakt",
    question:
      "Bei der Puppenstaffel auf 50 m erfolgt die Übergabe in der Wechselzone. Was gilt während dieses Wechselvorgangs?",
    answers: {
      a: "Beide am Wechsel beteiligten Sportler müssen mit einer Hand Kontakt zur Puppe haben.",
      b: "Nur der ankommende Sportler darf die Puppe berühren.",
      c: "Keiner der beiden Sportler muss die Puppe berühren.",
    },
    correct: "a",
    explanation:
      "Beim Wechsel in der gekennzeichneten Wechselzone müssen beide Beteiligten jeweils mit einer Hand Kontakt zur Puppe haben.",
    source: rule("3.4.2 Puppenstaffel", 58),
  },
  {
    id: "event-gurt25-start",
    question:
      "Wie legt der erste Sportler bei der 4 × 25 m Gurtretterstaffel den Gurt zum Start an?",
    answers: {
      a: "Über eine Schulter oder beide Schultern.",
      b: "Ausschließlich um ein Handgelenk.",
      c: "Erst nach dem Zielanschlag.",
    },
    correct: "a",
    explanation:
      "Zum Start legt der erste Sportler den Gurt des Gurtretters über eine oder beide Schultern an.",
    source: rule("3.5.2 Gurtretterstaffel", 59),
  },
  {
    id: "event-gurt25-leine",
    question:
      "Darf die Leine zwischen Gurt und Auftriebskörper bei der 4 × 25 m Gurtretterstaffel verkürzt sein?",
    answers: {
      a: "Ja, sie darf verkürzt sein.",
      b: "Nein, sie muss immer vollständig ausgelegt sein.",
      c: "Nur beim vierten Sportler auf den letzten fünf Metern.",
    },
    correct: "a",
    explanation:
      "Bei der 4 × 25 m Gurtretterstaffel darf die Leine zwischen Gurt und Auftriebskörper verkürzt sein.",
    source: rule("3.5.2 Gurtretterstaffel", 59),
  },
  {
    id: "event-gurt25-kontakt",
    question:
      "Was muss bei der 4 × 25 m Gurtretterstaffel während der Teilstrecken bestehen?",
    answers: {
      a: "Ständiger Kontakt zum Gurtretter.",
      b: "Ständiger Kontakt zur Bahnleine.",
      c: "Ständiger Kontakt beider Hände zum Beckenboden.",
    },
    correct: "a",
    explanation:
      "Beim Schwimmen der 4 × 25 m Gurtretterstaffel muss ein ständiger Kontakt zum Gurtretter bestehen.",
    source: rule("3.5.2 Gurtretterstaffel", 59),
  },
  {
    id: "event-gurt50-vierter",
    question:
      "Was beobachtest du beim vierten Sportler der 4 × 50 m Gurtretterstaffel vor dem Wechsel?",
    answers: {
      a: "Er trägt Flossen und wartet mit einer Hand am Beckenrand oder Startblock auf den Anschlag des dritten Sportlers.",
      b: "Er wartet ohne Flossen auf dem Startblock auf den Zielanschlag.",
      c: "Er startet vor dem Anschlag des dritten Sportlers von der Beckenmitte.",
    },
    correct: "a",
    explanation:
      "Der vierte Rettungssportler trägt Flossen und wartet im Wasser mit einer Hand am Beckenrand oder Startblock auf den Anschlag des dritten.",
    source: rule("3.6.2 Gurtretterstaffel", 61),
  },
  {
    id: "event-gurt50-verunglueckter",
    question:
      "Womit hält sich der Verunglückte in der 4 × 50 m Gurtretterstaffel nach Verlassen des 10-m-Aufnahmebereichs fest?",
    answers: {
      a: "Mit beiden Händen am Auftriebskörper und/oder Clip.",
      b: "Mit einer Hand an der Bahnleine.",
      c: "Ausschließlich mit den Füßen am Gurt.",
    },
    correct: "a",
    explanation:
      "Beim Verlassen des 10-m-Aufnahmebereichs muss sich der dritte Sportler als Verunglückter mit beiden Händen am Auftriebskörper und/oder Clip festhalten.",
    source: rule("3.6.2 Gurtretterstaffel", 61),
  },
  {
    id: "event-rettung25-erster",
    question:
      "Welche Strecke schwimmt der erste Sportler bei der 4 × 25 m Rettungsstaffel?",
    answers: {
      a: "25 m Freistil mit Flossen.",
      b: "25 m Rückenlage ohne Armtätigkeit mit Puppe.",
      c: "25 m Freistil mit Gurtretter und Verunglücktem.",
    },
    correct: "a",
    explanation:
      "Die erste Teilstrecke der 4 × 25 m Rettungsstaffel ist 25 m Freistil mit Flossen.",
    source: rule("3.7.2 Rettungsstaffel", 63),
  },
  {
    id: "event-rettung25-dritter",
    question:
      "Wie schwimmt der dritte Sportler die Teilstrecke der 4 × 25 m Rettungsstaffel?",
    answers: {
      a: "In Rückenlage ohne Armtätigkeit mit Flossen.",
      b: "In Freistil ohne Flossen mit Gurtretter.",
      c: "In Rückenlage mit dauernder Armtätigkeit und Puppe.",
    },
    correct: "a",
    explanation:
      "Der dritte Sportler trägt Flossen und schwimmt 25 m Rückenlage ohne Armtätigkeit; die Regeln zum erlaubten Armzug gelten weiterhin.",
    source: rule("3.7.2 Rettungsstaffel", 63),
  },
  {
    id: "event-rettung50-vierter",
    question:
      "Bei der 4 × 50 m Rettungsstaffel wartet der vierte Sportler an der Wand. Worauf wartet er vor seiner Teilstrecke?",
    answers: {
      a: "Auf den Anschlag des dritten Sportlers.",
      b: "Auf den Startpfiff des ersten Sportlers.",
      c: "Auf die Siegerehrung des vorherigen Laufs.",
    },
    correct: "a",
    explanation:
      "Der vierte Sportler trägt Flossen und wartet mit einer Hand am Beckenrand oder Startblock auf den Anschlag des dritten.",
    source: rule("3.8.2 Rettungsstaffel", 65),
  },
  {
    id: "event-rettung50-wende-5m",
    question:
      "Bei der 4 × 50 m Rettungsstaffel auf einer 25-m-Bahn wendet der dritte Sportler mit Puppe. Bis zu welcher Markierung muss die Puppe nach der Wende wieder korrekt gehalten werden?",
    answers: {
      a: "Bis der Kopf der Puppe die 5-m-Markierung erreicht.",
      b: "Bis der Kopf der Puppe die 15-m-Markierung erreicht.",
      c: "Erst beim nächsten Staffelstart.",
    },
    correct: "a",
    explanation:
      "Für den dritten Sportler gilt nach der Wende die 5-m-Markierung; der Kontakt zur Puppe mit mindestens einer Hand muss permanent bestehen bleiben.",
    source: rule("3.8.2 Rettungsstaffel", 65),
  },
  {
    id: "event-rettung50-wende-10m",
    question:
      "Bei derselben Staffel wendet auf einer 25-m-Bahn der vierte Sportler mit Flossen und Puppe. Bis zu welcher Markierung muss die Puppe wieder korrekt gehalten werden?",
    answers: {
      a: "Bis der Kopf der Puppe die 10-m-Markierung erreicht.",
      b: "Erst nach dem Zielanschlag.",
      c: "Bis der Fuß des Sportlers die 25-m-Markierung erreicht.",
    },
    correct: "a",
    explanation:
      "Für den vierten Sportler mit Flossen gilt nach der Wende die 10-m-Markierung; der Kontakt zur Puppe mit mindestens einer Hand muss permanent bestehen bleiben.",
    source: rule("3.8.2 Rettungsstaffel", 65),
  },
  {
    id: "event-puppe-aufnahme-ohne-flossen",
    question:
      "Beim 50 m Retten einer Puppe ohne Flossen: Was muss der Sportler vor dem Abtauchen zur Puppenaufnahme tun?",
    answers: {
      a: "Nach dem Start auftauchen, bevor er zur Puppe abtaucht.",
      b: "Den Gurtretter einklinken.",
      c: "Die Flossen vor der Aufnahme ausziehen.",
    },
    correct: "a",
    explanation:
      "Der Sportler muss nach dem Start auftauchen, bevor er zur Puppenaufnahme abtaucht. Er muss nicht erst bei der 25-m-Markierung auftauchen.",
    source: rule("2.6.2 Retten einer Puppe", 39),
  },
  {
    id: "event-puppe-aufnahme-kontrolle",
    question:
      "Beim 50 m Retten einer Puppe ohne Flossen: Was dient im 5-m-Aufnahmebereich als Orientierung?",
    answers: {
      a: "Der Kopf der Puppe.",
      b: "Der Fuß des Sportlers.",
      c: "Die Position des Zielrichters.",
    },
    correct: "a",
    explanation:
      "Für den 5-m-Aufnahmebereich dient der Kopf der Puppe als Orientierung.",
    source: rule("2.6.2 Retten einer Puppe", 39),
  },
  {
    id: "event-puppe-verschluesse",
    question:
      "Ein Sportler schleppt eine Puppe außerhalb eines Bereichs mit Sonderregeln. Welcher Griff ist nicht regelgerecht?",
    answers: {
      a: "Festhalten an den Verschlüssen der Puppe.",
      b: "Halten der Puppe mit mindestens einer Hand.",
      c: "Halten der Puppe mit in Schwimmrichtung weisendem Kopf.",
    },
    correct: "a",
    explanation:
      "Beim Schleppen darf die Puppe nicht an den Verschlüssen gehalten werden. Beobachtete Verstöße werden auf einer Fehlermeldekarte festgehalten.",
    source: rule("1.6.2 Schleppen der Puppe", 27),
  },
];
