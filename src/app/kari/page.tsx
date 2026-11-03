import { H1, H2, H3, LI, UL } from "@/client/components/typography/Typography";
import { zw } from "@/client/utils/zw";
import { Anchor, ExternalLink, Lightbulb } from "lucide-react"; // Assuming you're using the lucide-react package
import { Metadata } from "next";
import Image from "next/image";
import { type ComponentProps, type ReactNode } from "react";

const Text = zw.div`prose`;
const Container = zw.div`max-w-2xl w-full`;
const Row = zw.div`flex w-full justify-center p-4`;
const IFrameContainer = zw.div`relative w-full pt-[56.25%]`;

const Event = ({ title, children }: { title: string; children: ReactNode }) => {
  const anchorId = title.toLowerCase().replace(/\s+/g, "-"); // Convert title to a URL-safe string

  return (
    <div id={anchorId} className="mb-10">
      <H3 className="mb-4">{title}</H3>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
};

export const metadata: Metadata = {
  title: "Regelwerkseinführung für angehende Kampfrichter*innen",
  description:
    "Lifesaving Team - The software for managers in lifesaving sports",
  openGraph: {
    title: "Regelwerkseinführung für angehende Kampfrichter*innen",
    description:
      "Lifesaving Team - The software for managers in lifesaving sports",
    images: "https://lifesaving.team/og/kari.png",
    locale: "de_DE",
    type: "website",
  },
};

const BlockquoteRegelwerk = ({
  children,
  author,
  page,
}: {
  children: ReactNode;
  author?: string;
  page?: number;
}) => {
  return (
    <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-700 bg-gray-50 p-4 rounded-md">
      <div className="mb-2">{children}</div>
      {author && <cite className="text-gray-600">— {author}</cite>}
      {page && (
        <div className="text-gray-500 text-sm mt-1">
          <a
            href={`https://www.dlrg.de/fileadmin/user_upload/DLRG.de/Fuer-Mitglieder/AA_DLRG2019/Rettungssport/Ueber_den_Rettungssport/Regelwerk_2024/Regelwerk-Rettungssport-2024_Pool-Mehrkampf-Meisterschaften.pdf#page=${page}`}
            className="underline flex items-center gap-1"
            target="_self"
          >
            Regelwerk S. {page} <ExternalLink className="inline w-3 h-3" />
          </a>
        </div>
      )}
    </blockquote>
  );
};

const Callout = ({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) => {
  return (
    <div className="flex items-start p-4 bg-blue-50 border border-blue-200 rounded-lg">
      <div className="mr-3 text-blue-600">
        <Lightbulb className="w-6 h-6" />
      </div>
      <div>
        {title && <h3 className="font-semibold text-blue-800 mb-2">{title}</h3>}
        <div className="text-blue-700">{children}</div>
      </div>
    </div>
  );
};

const SectionHeading = zw((props: ComponentProps<typeof H2>) => (
  <H2 {...props} />
))`mt-10 mb-4 text-red-800`;

const Page = () => {
  return (
    <>
      <Row>
        <Container>
          <H1 className="mb-2">
            Regelwerkseinführung
            <br />
            für angehende Kampfrichter*innen
          </H1>
          <Text className="mb-8 text-muted-foreground">
            Basierend auf dem{" "}
            <a
              href={`https://www.dlrg.de/fileadmin/user_upload/DLRG.de/Fuer-Mitglieder/AA_DLRG2019/Rettungssport/Ueber_den_Rettungssport/Regelwerk_2024/Regelwerk-Rettungssport-2024_Pool-Mehrkampf-Meisterschaften.pdf`}
              className="underline"
              target="_self"
            >
              "Regelwerk für Mehrkampf-Meisterschaften im Rettungsschwimmen
              Schwimmbad-Disziplinen; Gültig ab 1. Januar 2024"
            </a>
          </Text>
          <SectionHeading>
            Über das Regelwerk und das Kampfrichterwesen
          </SectionHeading>
          <Text>
            Das nationale Regelwerk wird immer wieder aktualisiert und ist in
            der aktuell gültigen Form unter{" "}
            <a
              href={`https://www.dlrg.de/mitmachen/rettungssport/informationen/`}
              className="underline"
              target="_self"
            >
              https://www.dlrg.de/mitmachen/rettungssport/informationen/
            </a>{" "}
            verfügbar. Das Regelwerk ist aufgeteilt in
            <ul className="list-disc mt-4 ml-4">
              <li>
                <b>Teil 1: Allgemeine Regeln</b> welcher z.B. Zuständigkeiten
                und Termine, Sicherheitsmaßnahmen und Hinweise zu Siegerehrungen
                beinhaltet.
              </li>
              <li>
                <b>Teil 2: Wettkampfregeln</b> welcher wettkampfspezifische
                Regeln zum Beispiel zu Altersklassen, Qualifikation und Wertung
                beinhaltet.
              </li>
              <li>
                <b>Teil 3: Durchführungsbestimmungen</b> welche insbesondere
                eine detaillierte Beschreibung der Disziplinen beinhalten.
              </li>
            </ul>
            <br />
            Dazu kommt ein Anhang mit weiteren Informationen zu
            Wettkampfmaterial.
            <br />
            Der "Teil 3: Durchführungsbestimmungen" ist auch als separates
            Dokument verfügbar und zum Beispiel zur Benutzung und als Referenz
            während eines laufenden Wettkampfs gedacht.
            <br />
            <br />
            Darüber hinaus gelten organisatorische "Anweisungen für das
            Kampfrichterwesen", welche in der aktuell gültigen Form unter{" "}
            <a
              href={`https://www.dlrg.de/mitmachen/rettungssport/kampfrichter/`}
              className="underline"
              target="_self"
            >
              https://www.dlrg.de/mitmachen/rettungssport/kampfrichter/
            </a>{" "}
            verfügbar sind. Darin enthalten sind unter anderem Informationen zu:
            <ul className="list-disc mt-4 ml-4">
              <li>Aufgaben und Pflichten der Kampfrichter</li>
              <li>Ausbildungsstufen</li>
              <li>Organisation der Aus- und Fortbildungen</li>
              <li>Kampfrichterkleidung</li>
            </ul>
          </Text>

          <SectionHeading>Merkblätter und Klarstellungen</SectionHeading>
          <Text className="mb-4">
            Das Regelwerk wird durch Klarstellungen und Merkblätter ergänzt:
            Klarstellungen erläutern einzelne Regeln und berücksichtigen spätere
            Ergänzungen. Merkblätter regeln oder erläutern bestimmte Themen,
            etwa Ausrüstung oder Wertungsgrundlagen. Ihr Geltungsbereich und
            ihre Fassung sind jeweils zu beachten. Vor jedem Wettkampf sollten
            das aktuelle Regelwerk, die ergänzenden Dokumente und die
            Ausschreibung geprüft werden.
          </Text>
          <UL>
            <LI>
              <a
                className="underline"
                href="/documents/kari/klarstellungen-regelwerk-2025.pdf"
              >
                Klarstellungen zum Regelwerk, Stand 1. Dezember 2025
              </a>
              : unter anderem zu Starts, Staffelwechseln und Puppendisziplinen.
              Das Regelwerk von 2024 bleibt gültig.
            </LI>
            <LI>
              <a
                className="underline"
                href="/documents/kari/merkblatt-sport-03-23-flossen.pdf"
              >
                Sport-03-23: Abmessungen von Wettkampfflossen
              </a>
              : Maße und altersabhängige Einschränkungen.
            </LI>
            <LI>
              <a
                className="underline"
                href="https://dlrg.net/apps/dokumente?page=assetService&amp;noheader=1&amp;aid=892262&amp;v=o&amp;file=DLRG_Merkblatt_Schwimmkleidung_A4_251201.pdf"
              >
                Sport-01-25: Schwimmbekleidung
              </a>
              : Anforderungen an Schnitt und Material sowie Ausnahmen
              (ISC-Anmeldung kann erforderlich sein).
            </LI>
            <LI>
              <a
                className="underline"
                href="/documents/kari/merkblatt-sport-04-25-rec-werte-2026.pdf"
              >
                Sport-04-25: rec-Werte für Mehrkampf-Meisterschaften 2026
              </a>
              : Grundlage für die Punkteberechnung im Wettkampfjahr 2026; für
              spätere Jahre die jeweils gültigen Werte prüfen.
            </LI>
          </UL>
          <Text className="mt-4">
            Nicht jedes Merkblatt gilt für jeden Wettkampf: Sport-05-26 zu
            Endläufen und Wertungspunkten betrifft die Deutsche Ocean
            Meisterschaft, die DLRG-Trophy und den Juniorenrettungspokal. Der
            Leitfaden Sport-02-18 richtet sich an Ausrichter der Deutschen
            Seniorenmeisterschaften. Weitere Unterlagen und aktuelle Fassungen
            stehen im{" "}
            <a className="underline" href="https://dlrg.net/">
              DLRG-ISC
            </a>{" "}
            und auf der{" "}
            <a
              className="underline"
              href="https://www.dlrg.de/mitmachen/rettungssport/informationen/"
            >
              DLRG-Regelwerksseite
            </a>{" "}
            zur Verfügung.
          </Text>

          <SectionHeading>Kampfrichterstufen Schwimmbad</SectionHeading>
          <div className="flex flex-col gap-4">
            <div>
              <Text>
                Je nach Kampfrichterlizenz dürfen unterschiedliche Aufgaben im
                Kampfgericht wahrgenommen werden.
              </Text>
              <UL>
                <LI>
                  <b>F1:</b> Zeitnehmer (und Zeitnehmerobmann/-frau),
                  Wenderichter, Zielrichter
                </LI>
                <LI>
                  <b>E1:</b> Starter, Schwimmrichter, Auswerter
                </LI>
                <LI>
                  <b>D1:</b> Wettkampfleiter, Schiedsrichter
                </LI>
              </UL>
            </div>
            <BlockquoteRegelwerk>
              Die Mitglieder der Veranstaltungsleitung (Veranstaltungsleiter,
              Veranstaltungssprecher, Protokollführer) sind keine Kampfrichter
              im Sinne der Anweisung. Dennoch sollten sie über ausreichende
              Kenntnisse der Regelwerke und Anweisung verfügen.
            </BlockquoteRegelwerk>
            <div>
              <Image
                src="/images/kari/Kampfgericht.svg"
                alt="Kampfgericht"
                width={672}
                height={754}
              />
            </div>
          </div>
          <SectionHeading>
            Aufgaben der Kampfrichter der Lizenzstufe&nbsp;F1
          </SectionHeading>
          <div className="flex flex-col gap-4">
            <Event title="Zeitnehmerobmann/-frau">
              <Callout>
                Nur erfahren Zeitnehmer werden als Obmann oder Obfrau
                eingesetzt. Auf die Aufgaben gehen wir deshalb hier nicht
                genauer ein.
              </Callout>
            </Event>
            <Event title="Zeitnehmer">
              <Callout>
                Hinweise zu "automatischer Zeitnahme" können ignoriert werden,
                solange keine automatische Zeitmessanlage eingesetzt wird.
              </Callout>
              <Callout>
                Zeitnehmer nehmen bei Wenden und Staffelwechseln auch die
                Aufgabe eines Wenderichters wahr. Auf dem einsehbaren
                Streckenbereich (~5 Meter) unterstützen sie zudem die
                Schwimmrichter und bewerten die korrekte Ausführung der
                Disziplin.
              </Callout>
              <div>
                <Text>
                  Die Zeitnehmer nehmen während des Laufes eine Position direkt
                  am Beckenrand neben dem Startblock ein, so dass sie eine
                  einwandfreie Sicht auf den Anschlagbereich der ihnen
                  zugewiesenen Bahn haben. Die Aufgaben der Zeitnehmer sind:
                </Text>
                <UL>
                  <LI>Zeitnahme der Teilnehmer auf ihrer Bahn</LI>
                  <LI>
                    Überprüfung der Namen der auf ihren Bahnen startenden
                    Rettungssportler
                  </LI>
                  <LI>
                    Mit dem Startsignal setzen sie ihre Uhren in Gang und halten
                    sie an, wenn die Rettungssportler ihre Disziplin auf ihrer
                    Bahn beendet haben
                  </LI>
                  <LI>Sie können dem Sportler die gestoppte Zeit zeigen</LI>
                  <LI>
                    Die gemessene Zeit ist von ihnen auf der Startkarte in
                    Minuten, Sekunden, Zehntel- und Hundertstelsekunden (z.B.
                    1:05,22) zu notieren und abzuzeichnen
                  </LI>
                  <LI>
                    Bei intakter automatischer Zeitnahme übertragen sie die
                    automatisch genommene Zeit und die per Handzeitnahme
                    ermittelte Zeit auf die Startkarte. Bei nicht korrekter
                    automatischer Zeitnahme vermerken sie zusätzlich „HZ“ für
                    Handzeit
                  </LI>
                  <LI>
                    Wesentliche Abweichungen einer automatisch genommenen Zeit
                    von der Handzeitnahme melden sie dem Zeitnehmerobmann
                  </LI>
                  <LI>
                    Auf Verlangen zeigen sie dem Zeitnehmerobmann, dem
                    Wettkampfleiter oder dem Schiedsgericht die genommene Zeit
                  </LI>
                  <LI>
                    Aufgrund der kurzen Pfiffe des Wettkampfleiters stellen sie
                    ihre Uhren auf Null und geben diesem ein Zeichen, dass sie
                    für den nächsten Start bereit sind
                  </LI>
                  <LI>
                    <b>
                      Eintragung von Verstößen gegen Wettkampf&shy;regeln und
                      Durch&shy;führungs&shy;bestimmungen bei Wenden,
                      Staffel&shy;wechseln und Ziel&shy;anschlag auf den von
                      ihnen einsehbaren Streckenbereich mit genauer Angabe des
                      Verstoßes, ggf. Verstoß&shy;codes und des Verursachers auf
                      einer Fehler&shy;melde&shy;karte und umgehende
                      Weiter&shy;leitung an den Wettkampf&shy;leiter.
                    </b>
                  </LI>
                </UL>
              </div>
            </Event>
            <Event title="Wenderichter">
              <div>
                <Text>
                  Die Wenderichter befinden sich während eines Laufes direkt am
                  Beckenrand an der Wendeseite und zwar so, dass sie die
                  Rettungssportler auf den ihnen zugewiesenen Bahnen unmittelbar
                  beobachten können.
                  <br />
                  Die Aufgaben der Wenderichter sind:
                </Text>
                <UL>
                  <LI>
                    Beobachtung der regelgerechten Ausführung der Wenden und
                    Staffelwechsel auf dem einsehbaren Streckenbereich mit
                    genauer Angabe des Verstoßes, ggf. Verstoßcodes und
                    Verursachers auf einer Fehlermeldekarte und umgehende
                    Weiterleitung an den Wettkampfleiter.
                  </LI>
                  <LI>
                    Bei den 50 m (25 m) Disziplinen in einem 50 m (25 m) Becken
                    überprüfen sie vor dem Start die Namen der auf ihren Bahnen
                    startenden Rettungssportler.
                  </LI>
                </UL>
              </div>
            </Event>
            <Event title="Zielrichter">
              <div>
                <Text>
                  Die Zielrichter befinden sich möglichst auf einem erhöhten
                  Platz in Verlängerung der Ziellinie, von dem sie einen guten
                  und unversperrten Überblick über die Wettkämpfe und Ziellinie
                  haben.
                  <br />
                  Die Aufgaben der Zielrichter sind:
                </Text>
                <UL>
                  <LI>
                    Registrierung des Einlaufs der Rettungssportler eines jeden
                    Wettkampflaufes
                  </LI>
                  <LI>
                    Notierung des Einlaufs auf der Zieleinlaufkarte
                    ausschließlich aufgrund eigener Beobachtungen
                  </LI>
                  <LI>
                    Keine Wahrnehmung anderer Aufgaben während dieses Einsatzes.
                  </LI>
                </UL>
              </div>
            </Event>
            <H3 className="mb-4 italic !font-extrabold">
              TIPPS UND HINWEISE FÜR KAMPFRICHTER DER STUFE F1
            </H3>
            <Callout>
              <UL>
                <LI>
                  Zeitnehmer müssen schnell die Zeiten notieren, um den
                  Wettkampf nicht zu verzögern.
                </LI>
                <LI>
                  Beim Start schließen die Zeitnehmer die Augen oder fixieren
                  einen Punkt abseits des Beckens, um sich nicht von einem
                  möglichen Frühstart irritieren zu lassen.
                </LI>
                <LI>
                  Die Uhren werden erst mit den kurzen Pfiffen vor dem Start des
                  nächsten Laufs auf Null zurückgestellt.
                </LI>
                <LI>
                  Zeitnehmer und Zielrichter brauchen uneingeschränkte Sicht auf
                  den Anschlagsbereich.
                </LI>
                <LI>
                  Zielrichter notieren die Reihenfolge ggf. zunächst blind auf
                  der Rückseite der Zielkarte, um die Augen nicht vom
                  Anschlagsbereich nehmen zu müssen.
                </LI>
                <LI>
                  Ein griffbereites Regelwerk hilft im Wettkampf, schnell
                  Regeln, Verstöße und Verstoßcodes nachzuschlagen.
                </LI>
                <LI>
                  Einsprüche gegen Ergebnisse oder Entscheidungen müssen in der
                  Regel innerhalb von 30 Minuten nach Aushang der jeweiligen
                  Ergebnisliste oder Zwischenergebnisse eingelegt werden. Die
                  Einsatzdauer ist mit der Wettkampfleitung abzustimmen;
                  Kampfrichter sollten beim Abbau helfen.
                </LI>
                <LI>
                  Kampfrichter sind in jeder Hinsicht zur Neutralität
                  verpflichtet. Neutrale Kleidung ist erwünscht und
                  Anfeuerungsrufe sind nicht erlaubt.
                </LI>
              </UL>
            </Callout>
            <H3 className="mb-4">Start-, Zieleinlauf- und Fehlermeldekarten</H3>
            Folgende Karten müssen, je nach Position von den Kampfrichtern
            ausgefüllt werden. Das Eintragen soll zügig und immer nach dem
            gleichen Muster, d.h. zum Beispiel immer die Zeit des gleichen
            Zeitnehmers oben erfolgen.
            <div className="flex flex-col gap-8">
              <div className="flex flex-col gap-2">
                <Callout>
                  Die Startkarten sind mittlerweile immer vorausgefüllt. Vor dem
                  Start muss sichergestellt werden, dass der richtige Starter
                  oder die richtige Staffel am Start steht. Die gestoppten
                  Zeiten werden bei "Zeit 1" und "Zeit 2", wie auf der Uhr zu
                  lesen eingetragen. Eine dritte Zeit, z.B. von Obmann/-frau
                  wird eingetragen wo Platz ist und entsprechend vermerkt (z.B.
                  bei "Automatische Zeit").
                  <br />
                  Die Karte muss von <b>mindestens einem</b> Zeitnehmer der Bahn
                  unterzeichnet werden.
                </Callout>
                <Image
                  className="self-center"
                  src="/images/kari/start.png"
                  alt="Startkarte"
                  width={559}
                  height={800}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Callout>
                  Wie unter "Tipps" vermerkt: Zielrichter notieren die
                  Reihenfolge ggf. zunächst blind auf der Rückseite der
                  Zielkarte, um die Augen nicht vom Anschlagsbereich nehmen zu
                  müssen. Auch diese Karten sind häufig vorausgefüllt. In dem
                  Fall ist unbedingt darauf zu achten, dass die richtig Karte im
                  richtigen Lauf benutzt wird.
                  <br />
                  Die Karte muss unterzeichnet werden.
                </Callout>
                <Image
                  className="self-center"
                  src="/images/kari/ziel.jpg"
                  alt="Zieleinlaufkarte"
                  width={559}
                  height={800}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Callout>
                  Wenn Fehler beobachtet werden ist eine Fehlerkarte{" "}
                  <b>vollständig</b> auszufüllen. Insbesondere die folgenden
                  Angaben im oberen Teil sind wichtig für die Zuordnung und um
                  die Form zu wahren.
                  <ul className="list-disc mt-4 ml-4">
                    <li>
                      Name (des Starters oder, bei Staffeln der Mannschaftsname)
                    </li>
                    <li>Alterklasse</li>
                    <li>Geschlecht (M/W)</li>
                    <li>Wettkampf bzw. Disziplin</li>
                    <li>Lauf</li>
                    <li>Bahn</li>
                  </ul>
                  <br />
                  Die <b>Beanstandung</b> muss möglichst genau, mit Angabe des
                  exakten Fehlers und, sofern sinnvoll folgenden Angaben
                  ausgefüllt werden. Dabei ist nach Möglichkeit die Formulierung
                  aus dem Regelwerk zu verwenden.
                  <ul className="list-disc mt-4 ml-4">
                    <li>Fehlercode laut Regelwerk (im Zweifel weglassen)</li>
                    <li>Position des Sportlers in der Staffel</li>
                    <li>
                      Wo der Fehler stattgefunden hat (z.B. "bei etwa 10m bis
                      15m", "unmittelbar vor der Wende")
                    </li>
                    <li>
                      Über welche Distanz der Fehler vorlag (z.B. "ca. drei
                      Meter weit")
                    </li>
                    <li>
                      Ob der Fehler einmalig oder mehrfach auf der Strecke
                      vorkam
                    </li>
                  </ul>
                  <br />
                  <b>
                    Die Fehlermeldekarte muss vom Kampfrichter unterzeichnet und
                    dem Wettkampfleiter (nicht direkt der Auswertung) zugeführt
                    werden.
                  </b>
                </Callout>
                <Image
                  className="self-center"
                  src="/images/kari/fehler.jpg"
                  alt="Fehlermeldekarte"
                  width={559}
                  height={800}
                />
              </div>
            </div>
            <H3 className="mb-4">Stoppuhr</H3>
            <div className="flex flex-col gap-8">
              <Callout>
                Eine Stoppuhr hat fast immer drei wesentliche Tasten. Mit der{" "}
                <b>"Start/Stop"-Taste</b> (normalerweise rechts über dem
                Display) kann die Zeit gestartet und wieder gestoppt werden. Mit
                der <b>"Reset"-Taste</b> (normalerweise links über dem Display)
                wird die Uhr auf "Null" zurückgestellt. Die "Reset"-Taste wird
                zudem dafür genutzt, Zwischenzeiten zu nehmen, was allerdings
                bei Wettkämpfen der DLRG nie von den Kampfrichtern gemacht
                werden sollte.
                <br />
                Mit der <b>"Mode"-Taste</b> kann zwischen verschiedenen
                Funktionen der Uhren (abhängig vom Modell: Uhrzeit, Timer, Alarm
                etc.) umgeschaltet werden. Diese Taste sollte normalerweise
                nicht bedient werden, man muss allerdings wissen, wie man wieder
                zur normalen Stoppuhr-Funktion zurückkommt, sollte man
                versehentlich in einen anderen Modus gewechselt haben.
                <br />
                <br />
                Uhren werden je nach Veranstaltung vom Ausrichter gestellt oder
                vom Kampfrichter mitgebracht und vor Ort geprüft. Jeder
                Zeitnehmer muss sich vor dem Einsatz mit zu nutzenden Uhr
                beschäftigen und diese bedienen können.
              </Callout>
              <Image
                className="self-center"
                src="/images/kari/stoppuhr.jpeg"
                alt="Stoppuhr"
                width={559}
                height={800}
              />
            </div>
          </div>

          <SectionHeading>Staffeln</SectionHeading>
          <div className="flex flex-col gap-4 mb-10">
            <BlockquoteRegelwerk page={20}>
              <p>
                Folgende Disziplinen müssen bei Meisterschaften ausgeschrieben
                und durchgeführt werden:
              </p>
              <br />

              <b>AK 12:</b>
              <UL>
                {[
                  "4 x 50 m Hindernisstaffel",
                  "4 x 25 m Rückenlage ohne Armtätigkeit",
                  "4 x 25 m Gurtretterstaffel",
                  "4 x 25 m Rettungsstaffel",
                ].map((title) => {
                  const anchorId = title.toLowerCase().replace(/\s+/g, "-");
                  return (
                    <LI key={title}>
                      <a href={`#${anchorId}`} className="underline">
                        {title} <Anchor className="w-3 h-3 inline" />
                      </a>
                    </LI>
                  );
                })}
              </UL>
              <br />

              <b>AK 13/14 bis offene AK:</b>
              <UL>
                {[
                  "4 x 50 m Hindernisstaffel",
                  "4 x 25 m Puppenstaffel",
                  "4 x 50 m Gurtretterstaffel",
                  "4 x 50 m Rettungsstaffel",
                ].map((title) => {
                  const anchorId = title.toLowerCase().replace(/\s+/g, "-");
                  return (
                    <LI key={title}>
                      <a href={`#${anchorId}`} className="underline">
                        {title} <Anchor className="w-3 h-3 inline" />
                      </a>
                    </LI>
                  );
                })}
              </UL>
            </BlockquoteRegelwerk>
            <Callout>
              <p>
                Diese Liste der Disziplinen sollte man kennen. Sie werden im
                folgenden im Detail erklärt. Eine Mannschaft darf aus 4 oder 5
                Mitgliedern bestehen wobei pro Staffel nur 4 Sportler eingesetzt
                werden können.
              </p>
            </Callout>
          </div>
          <Event title="4 x 50 m Hindernisstaffel">
            <Callout>
              Zeitnehmer beobachten bei der Staffelablösung, ob der folgende
              Rettungssportler bis zum Anschlag mit mindestens einem Teil eines
              Fußes oder einer angelegten Flosse den Startblock bzw. Beckenrand
              berührt. Kann ein Rettungssportler das Becken nach seiner
              Teilstrecke nicht verlassen, muss er auf der Zielseite deutlichen
              Abstand zur Wand halten (Klarstellungen, Abschnitt 1.3).
            </Callout>
            <Callout>
              Die 4 x 50m Hindernisstaffel wird in <b>allen</b> hier
              aufgeführten Altersklassen geschwommen. Es ist die einzige Staffel
              bei der auch die unter 12-jährigen schon jeweils 50 Meter, statt
              nur 25 Meter schwimmen müssen.
            </Callout>
            <BlockquoteRegelwerk page={54}>
              <p className="font-bold">3.2.2 Ablauf</p>
              <p>
                Nach dem Startsignal legen die Rettungssportler nacheinander die
                vorgeschriebene Strecke in Freistil zurück und untertauchen die
                Hindernisse. Jeder Rettungssportler muss dabei nach seinem Start
                vor und hinter jedem Hindernis mindestens einmal mit dem Kopf
                die Wasseroberfläche durchbrechen.
              </p>
              <p>
                Beim Untertauchen des Hindernisses ist ein Abstoßen vom
                Beckenboden erlaubt.
              </p>
            </BlockquoteRegelwerk>
            <IFrameContainer className="">
              <iframe
                src="https://www.youtube.com/embed/RW1No9yaTT8?si=TrB_GOm0P6ffMMYm"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </IFrameContainer>
          </Event>
          <Event title="4 x 25 m Rückenlage ohne Armtätigkeit">
            <BlockquoteRegelwerk page={56}>
              <p className="font-bold">3.3.2 - Ablauf</p>
              <p>
                Alle vier Rettungssportler starten aus dem Wasser Nach dem
                Startsignal legen die Rettungssportler nacheinander 25 m in
                Rückenlage ohne Armtätigkeit zurück. Direkt im Anschluss an den
                Start bzw. den Wechsel ist nach dem Abstoßen bzw. Durchbrechen
                der Wasseroberfläche ein Armzug erlaubt.
              </p>
              <p>
                Die Rückenlage darf bis zur nächsten Ablösung bzw. bis zum
                nächsten Wechsel/Anschlag nicht verlassen werden.
              </p>
            </BlockquoteRegelwerk>
            <Callout>
              Bei dieser Staffel können verhältnismäßig viele Fehler passieren.
              Kampfrichter müssen die in "1.7.3 - Rückenlage ohne Armtätigkeit"
              und "1.3 - Staffelablösung" aufgeführten Besonderheiten kennen.
              Auf einer 50-m-Bahn erfolgt die Ablösung in der Wechselzone. Die
              Klarstellung von 2025 präzisiert den Armzug: Er ist direkt nach
              dem Abstoßen bzw. dem Durchbrechen der Wasseroberfläche mit dem
              Kopf erlaubt.
            </Callout>
            <BlockquoteRegelwerk page={28}>
              <p className="font-bold">1.7.3 - Rückenlage ohne Armtätigkeit</p>
              <p>
                Als Rückenlage ohne Armtätigkeit wird die beliebige Fortbewegung
                in Rückenlage ohne Verwendung der Arme bezeichnet, dabei dürfen
                die Schultern des Rettungssportlers maximal 90° zur Seite
                gedreht sein. Beim Startsignal/nach dem Wechsel und bei jeder
                Wende muss sich der Rettungssportler in Rückenlage abstoßen.{" "}
                <b>
                  Direkt nach dem Abstoßen bzw. Durchbrechen der
                  Wasseroberfläche ist ein Armzug erlaubt.
                </b>{" "}
                Der Rettungssportler darf die Rückenlage bis zum Anschlag nicht
                verlassen.
              </p>
            </BlockquoteRegelwerk>
            <BlockquoteRegelwerk page={26}>
              <p className="font-bold">1.3 - Staffelablösung</p>
              <p>
                Bei der Ablösung an der Beckenwand muss der sich im Wasser
                befindende folgende Rettungssportler mit mindestens einer Hand
                die Beckenwand/den Startblock berühren, bis der ankommende
                Rettungssportler angeschlagen hat. Dabei dürfen sich beide Füße
                nicht in oder auf der Überlaufrinne befinden.
              </p>
            </BlockquoteRegelwerk>
            <IFrameContainer className="">
              <iframe
                src="https://www.youtube.com/embed/nxIPwBxc5yY?si=6yXvRkD5AmsTUtMn"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </IFrameContainer>
          </Event>
          <Event title="4 x 25 m Gurtretterstaffel">
            <BlockquoteRegelwerk page={59}>
              <p className="font-bold">3.5.2 - Ablauf</p>
              <p>
                Nach dem Startsignal schwimmen die Rettungssportler nacheinander
                25 m Freistil mit Gurtretter, dabei muss ein ständiger Kontakt
                zum Gurtretter bestehen. Die Leine zwischen Gurt und
                Auftriebskörper darf verkürzt sein.
              </p>
              <p>
                Nach dem Wechsel muss der nachfolgende Rettungssportler den Gurt
                des Gurtretters über eine Schulter oder beide Schultern anlegen.
              </p>
            </BlockquoteRegelwerk>
            <Callout>
              <p>
                Wenderichter und Zeitnehmer beobachten den Staffelwechsel: An
                der Beckenwand muss der folgende Schwimmer diese oder den
                Startblock bis zum Anschlag mit mindestens einer Hand berühren.
                Auf einer 50-m-Bahn findet der Wechsel durch Übergabe des
                Gurtretters in der markierten Wechselzone statt.
              </p>
            </Callout>
            <Callout>
              <p>
                Ein Verrutschen des Gurts wird nicht geahndet sofern der Gurt
                mindestens einmal kurz über eine oder beide Schultern angelegt
                wurde und ein permanenter Kontakt zum Gurt besteht.
              </p>
            </Callout>
            <IFrameContainer className="">
              <iframe
                src="https://www.youtube.com/embed/YzmWUJ90wYM?si=bx6Q3-tFYkQYoLNd"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </IFrameContainer>
          </Event>
          <Event title="4 x 25 m Rettungsstaffel">
            <BlockquoteRegelwerk>
              <p className="font-bold">3.7.2 - Ablauf</p>
              <p>
                Nach dem Startsignal schwimmt der 1. Rettungssportler 25 m
                Freistil mit Flossen, anschließend schwimmt der 2.
                Rettungssportler 25 m Freistil. Der 3. Rettungssportler trägt
                Flossen und wartet im Wasser mit mindestens einer Hand am
                Beckenrand/Startblock auf den Anschlag des 2. Rettungssportlers
                und schwimmt 25 m in Rückenlage ohne Armtätigkeit mit Flossen.
                Der 4. Rettungssportler wartet im Wasser mit mindestens einer
                Hand am Beckenrand/Startblock bzw. in der Wechselzone auf den
                Anschlag/Abschlag des 3. Rettungssportlers. Er schwimmt 25 m in
                Rückenlage ohne Armtätigkeit.
              </p>
            </BlockquoteRegelwerk>
            <Callout>
              <p>
                Für die Schwimmer mit Flossen (Positionen 1 und 3) gelten die
                besonderen Regeln zum Schwimmen mit Flossen (s.u.).
                <br />
                Für die Rückenschwimmer (Positionen 3 und 4) gelten die
                besonderen Regeln zum Rückenschwimmen ohne Armtätigkeit (wie in
                Staffel "4 x 25 m Rückenlage ohne Armtätigkeit" beschrieben).
              </p>
            </Callout>
            <Callout>
              Die Zeitnehmer müssen ggf. gemäß{" "}
              <a
                href="/documents/kari/merkblatt-sport-03-23-flossen.pdf"
                className="underline"
                target="_self"
              >
                "Merkblatt Sport-03-23: Für Rettungssportwettkämpfe zugelassene
                Flossen"
              </a>{" "}
              auf die Maße und Beschaffenheit der eingesetzten Flossen achten
              und eventuelle Verstöße an Wettkampfleitung und Schiedsgericht
              melden.
            </Callout>
            <Callout>
              Flossen dürfen höchstens 65 cm lang und 30 cm breit sein; bis
              einschließlich 12 Jahre beträgt die maximale Breite 23 cm und das
              Flossenblatt darf nicht aus Fiberglas oder Carbon bestehen. Für
              13- und 14-Jährige sind Flossen mit angewinkeltem Fußgelenk nicht
              erlaubt. Maßgeblich ist das Geburtsjahr; im Zweifel entscheidet
              das Schiedsgericht über die Zulassung.
            </Callout>
            <BlockquoteRegelwerk page={28}>
              <p className="font-bold">1.7.2 - Flossenschwimmen</p>
              <p>
                Ein Start ohne am Fuß angelegte Flossen ist nicht zulässig.
                Verliert ein Rettungssportler jedoch während des Schwimmens eine
                oder beide Flossen, <b>kann</b> er sie wieder anlegen oder muss
                die Wettkampfdisziplin ohne sie fortsetzen.
              </p>
            </BlockquoteRegelwerk>
            <BlockquoteRegelwerk page={13}>
              <p className="font-bold">
                § 6 Ausrüstung, Material und Hilfsmittel
              </p>
              <p>
                Flossenhalter dürfen verwendet werden. Bis zum Alter von 12
                Jahren (entscheidend ist das Geburtsjahr im jeweiligen
                Wettkampfjahr) dürfen die Flossen eine maximale Breite von 23 cm
                nicht überschreiten
              </p>
            </BlockquoteRegelwerk>
            <IFrameContainer className="">
              <iframe
                src="https://www.youtube.com/embed/kfen1WYEQGg?si=UTWvQDHW2K-1a886&amp;start=991&amp;clip=UgkxuFKF4Bv_jkXIgdlzpWrt0_WxiOj4V_-M&amp;clipt=EKi-PBiIk0A"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </IFrameContainer>
          </Event>

          <Event title="4 x 25 m Puppenstaffel">
            <BlockquoteRegelwerk page={57}>
              <p className="font-bold">3.4.2 - Ablauf</p>
              <p>
                Jederzeit muss mindestens ein Rettungssportler permanent Kontakt
                mit mindestens einer Hand zur Puppe halten.
              </p>
              <p>
                Innerhalb des 5-m-Wechselbereiches (der Kopf der Puppe dient als
                Orientierung) gelten sowohl für den ankommenden als auch für den
                nachfolgenden Rettungssportler nicht die Kriterien für das
                Schleppen einer Puppe (s. 1.6, außer permanentem Kontakt zur
                Puppe).
              </p>
              <p>
                Der ankommende Rettungssportler darf den nachfolgenden
                Rettungssportler innerhalb des Wechselbereiches / der
                Wechselzone unterstützen (z. B. Nachschieben der Puppe). Dabei
                dient der Kopf der Puppe als Orientierung.
              </p>
            </BlockquoteRegelwerk>
            <Callout>
              Wenderichter und Zeitnehmer überwachen den Staffelwechsel: An der
              Beckenwand muss sich der nachfolgende Rettungssportler bis zum
              Anschlag mit mindestens einer Hand am Beckenrand oder Startblock
              festhalten. Auf einer 50-m-Bahn erfolgen der erste und dritte
              Wechsel durch Puppenübergabe in der markierten Wechselzone; dabei
              müssen beide Beteiligten mit einer Hand Kontakt zur Puppe haben.
              Vor, während und nach der Übergabe muss ständig mindestens ein
              Rettungssportler mit einer Hand Kontakt zur Puppe halten.
            </Callout>
            <IFrameContainer className="">
              <iframe
                src="https://www.youtube.com/embed/eN-4zq9SlJE?si=MqBmSwZZPznsxE9p"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </IFrameContainer>
          </Event>
          <Event title="4 x 50 m Gurtretterstaffel">
            <BlockquoteRegelwerk page={61}>
              <p className="font-bold">
                3.6 - Gurtretterstaffel (Medley Relay) (4 x 50 m)
              </p>
              <ul className="my-4">
                <li>1. Rettungssportler: 50 m Freistil</li>
                <li>2. Rettungssportler: 50 m Flossenschwimmen</li>
                <li>3. Rettungssportler: 50 m Freistil mit Gurtretter</li>
                <li>
                  4. Rettungssportler: 50 m Flossenschwimmen mit Gurtretter und
                  Verunglücktem
                </li>
              </ul>
              <p>
                [...] Der 3. Rettungssportler darf sich [als Verunglückter] bei
                der Wende [des 4. Schwimmers] auf den Beckenboden stellen und
                sich anschließend davon abstoßen. Kein Rettungssportler darf
                während der Schwimmdisziplin auf dem Boden laufen oder hüpfen.
                Eine Mithilfe des Verunglückten durch Beinbewegung ist erlaubt.
                Beim Wechsel und bei der Wende darf er sich von der Beckenwand
                abstoßen. Bei der Wende/beim Anschlag mit Gurtretter und
                Verunglücktem reicht der Anschlag des Retters.
              </p>
            </BlockquoteRegelwerk>
            <Callout>
              Theoretisch und im Detail ist diese Staffel relativ kompliziert,
              für die Wenderichter und Zeitnehmer sind allerdings nur wenige
              Punkte wirklich relevant. Dazu gehört, dass, wie bei allen
              Wechseln im Wasser auch hier der 4. Schwimmer so lange die Wand
              mit einer Hand berühren muss, bis der 3. Schwimmer angeschlagen
              hat.
            </Callout>
            <Callout>
              Wenderichter und Zeitnehmer beachten: Auf einer 25-m-Bahn wird
              beim vierten Rettungssportler während der Wende nicht geahndet,
              wenn die Leine nicht vollständig ausgelegt ist oder nicht unter
              Spannung steht (Klarstellungen, Abschnitt 3.6).
            </Callout>
            <Callout>
              Im erster Video unten sieht man einen Fehler der eine
              Disqualifikation (und damit 0 Punkte für diesen Lauf) nach sich
              zieht: Der 4. Sportler verliert den Kontakt zum Gurtretter. Obwohl
              er in sogar wiederherstellen kann, folgt zwangsläufig die
              Bestrafung.
            </Callout>
            <IFrameContainer className="">
              <iframe
                src="https://www.youtube.com/embed/ewpCimoeJvE?si=ogRMR1biTd6c8efx"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </IFrameContainer>
            <IFrameContainer className="">
              <iframe
                src="https://www.youtube.com/embed/4eon5zUTsKI?si=X8OC9oj4L0fzGNQU"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </IFrameContainer>
          </Event>

          <Event title="4 x 50 m Rettungsstaffel">
            <BlockquoteRegelwerk page={65}>
              <p className="font-bold">
                3.8 - Rettungsstaffel (Pool Lifesaver Relay) (4 x 50 m)
              </p>
              <ul className="my-4">
                <li>1. Rettungssportler: 50 m Freistil</li>
                <li>
                  2. Rettungssportler: 50 m Flossenschwimmen,{" "}
                  <b>Puppenaufnahme</b>
                </li>
                <li>3. Rettungssportler: 50 m Schleppen einer Puppe</li>
                <li>
                  4. Rettungssportler: 50 m Schleppen einer Puppe mit Flossen
                </li>
              </ul>
              <p>
                Nach dem Startsignal schwimmt der 1. Rettungssportler 50 m
                Freistil. Der 2. Rettungssportler schwimmt 50 m Freistil mit
                Flossen und holt die Puppe an die Wasseroberfläche. Der 3.
                Rettungssportler wartet im Wasser mit mindestens einer Hand am
                Beckenrand/Startblock, bis der Kopf der Puppe die
                Wasseroberfläche durchbrochen hat. Danach schleppt er die Puppe
                50 m.
              </p>
              <p>
                Der 4. Rettungssportler trägt Flossen und wartet im Wasser mit
                mindestens einer Hand am Beckenrand/Startblock auf den Anschlag
                des 3. Rettungssportlers. Danach schleppt er die Puppe 50 m mit
                Flossen.
              </p>
              <p>
                Beim Heraufholen bzw. bei der Übergabe darf der ankommende
                Rettungssportler die Puppe erst loslassen, wenn der nachfolgende
                sie ergriffen hat. Ab dem Heraufholen der Puppe muss jederzeit
                mindestens ein Rettungssportler permanent Kontakt mit mindestens
                einer Hand zur Puppe halten.
              </p>
              <p>
                [...] Bei einer Wassertiefe von mehr als 3 m wartet der 3.
                Rettungssportler im Wasser mit einer Hand am
                Beckenrand/Startblock in der anderen Hand die Puppe haltend auf
                den Anschlag des 2. Rettungssportlers. [
                <b>
                  d.h. die Puppe muss nicht durch den zweiten Schwimmer
                  hochgeholt werden.
                </b>
                ]
              </p>
              <p>
                Für die 25-m-Bahn gilt für den 3. und 4. Rettungssportler: Bei
                der Wende muss die Puppe bis zum Anschlag regelgerecht gehalten
                werden. Nach dem Wendevorgang muss sich die Puppe wieder in der
                korrekten Position befinden, wenn deren Kopf die 5-m-Markierung
                (3. Rettungssportler) bzw. 10-m-Markierung (4. Rettungssportler)
                erreicht.
              </p>
            </BlockquoteRegelwerk>
            <Callout>
              Wenderichter und Zeitnehmer achten besonders auf:
              <ul className="list-disc ml-4 mt-4">
                <li>
                  Bei einer Wassertiefe bis 3 m wartet der 3. Schwimmer mit
                  mindestens einer Hand am Beckenrand oder Startblock, bis der
                  Kopf der Puppe die Wasseroberfläche durchbrochen hat. Bei mehr
                  als 3 m Wassertiefe gilt die oben beschriebene Sonderregelung.
                </li>
                <li>
                  Der 4. Schwimmer wartet mit mindestens einer Hand am
                  Beckenrand oder Startblock bis zum Anschlag des 3. Schwimmers.
                </li>
                <li>
                  Beim Hochholen der Puppe, während und nach der Übergabe durch
                  den zweiten Schwimmer, muss ein ständiger Kontakt zur Puppe,
                  durch den 2. Schwimmer oder den 3. Schwimmer gewährleistet
                  sein. Die Puppe darf folglich nicht geworfen werden.
                </li>
                <li>
                  Auf einer 25-m-Bahn muss die Puppe vom Schwimmer bis zum
                  Anschlag an der Wende regelgerecht gehalten werden und darf
                  zum Beispiel nicht geschoben oder an den Verschlüssen gehalten
                  werden. Nach der Wende hat der Schwimmer 5 m (bzw. 10 m mit
                  Flossen) Zeit, die Puppe wieder in die korrekte, regelgerechte
                  Haltung zu bringen. Der Kontakt zur Puppe mit mindestens einer
                  Hand muss während der Wende bestehen bleiben.
                </li>
              </ul>
            </Callout>
            <Callout>
              Im Video unten ist die Staffel als "Mixed-Staffel" (d.h. mit Damen
              und Herren) zu sehen, wie sie im deutschen Regelwerk nicht
              vorkommt.
            </Callout>
            <IFrameContainer className="">
              <iframe
                src="https://www.youtube.com/embed/EwNrci3IFMA?si=WZrsc4ote4YDCH5r"
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
              ></iframe>
            </IFrameContainer>
          </Event>
        </Container>
      </Row>
    </>
  );
};

export default Page;
