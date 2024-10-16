import { Wettkampf } from "@/server/competitions/competitionSchema";
import {
  abfragenAntwortSchema,
  Registrierung,
  volunteerSchema,
} from "@/server/competitions/registrationSchema";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import mjml from "mjml";
import { z } from "zod";

type RegistrationTemplateParams = {
  wettkampf: Wettkampf;
  registrierung: Registrierung;
  registrationDateTimeFormatted: string;
};

const mapVolunteerQualification: Record<
  z.infer<typeof volunteerSchema>["qualifikation"],
  string
> = {
  helfer: "Helfer",
  kampfrichter_f1: "Kampfrichter F1",
  kampfrichter_e1: "Kampfrichter E1",
  kampfrichter_d1: "Kampfrichter D1",
  kampfrichter_e3: "Kampfrichter E3",
  kampfrichter_d3: "Kampfrichter D3",
};

const starter = ({
  wettkampf,
  registrierung,
}: {
  wettkampf: Wettkampf;
  registrierung: Registrierung;
}) => {
  const wertungsklasse = (wertungsklasseId: string) => {
    return wettkampf.wertungsklassen?.wertungsklassen?.find(
      (w) => w.id === wertungsklasseId,
    );
  };

  const disziplinen = (disziplinIds: string[]) => {
    console.log({ disziplinIds });

    const sorted = [...disziplinIds].sort();
    const disziplin = (disziplinId: string) =>
      wettkampf.disziplinen?.find((d) => d.id === disziplinId);

    return sorted
      .map(
        (id) =>
          `<span style="padding-top: 0; border:1px solid #e2e8f0; border-radius: 20px !important; padding: 4px; padding-left: 8px; padding-right: 8px; font-weight: 600; font-size: 12px; white-space:nowrap; margin-right: 2px;">${[disziplin(id)?.strecke, disziplin(id)?.name].filter(Boolean).join(" ")}</span>`,
      )
      .join("");
  };

  return registrierung.teilnehmer.starter
    ?.map(
      (s, i) => `
        <tr>
          <td>${i}</td>
          <td>${[s.person.vorname, s.person.nachname].filter(Boolean).join(" ")}</td>
          <td>${s.person.geburtsjahrgang}</td>
          <td>${s.person.geschlecht.slice(0, 1)}</td>
          <td>${wertungsklasse(s.wertungsklasseId)?.name ?? ""}</td>
        </tr>
        <tr style="border-bottom:1px solid #e2e8f0">
          <td></td>
          <td colspan="5" style="line-height: 28px">
            ${disziplinen(s.disziplinen.map((d) => d.disziplinId))}
          </td>
        </tr>`,
    )
    .join("");
};

const abfragen = (
  abfragenAntworten: z.infer<
    typeof abfragenAntwortSchema
  >["abfrageAntworten"] = [],
) => {
  return abfragenAntworten
    ?.map((abfrage) => {
      const { abfrage: question, antwort } = abfrage;
      // Handle boolean, number, and text types
      const formattedAntwort =
        typeof antwort === "boolean"
          ? antwort
            ? "ja"
            : "nein"
          : typeof antwort === "number"
            ? antwort.toString()
            : antwort || "";

      if (typeof antwort === "string" && antwort.trim()) {
        return `
            <tr>
              <td colspan="1">${question ?? ""}</td>
            </tr>
            <tr>
              <td colspan="2" style="padding-top: 0; font-weight: 600; min-width: 20px">${antwort}</td>
            </tr>
          `;
      }

      return `
          <tr>
            <td>${question ?? ""}</td>
            <td style="font-weight: 600">${formattedAntwort}</td>
          </tr>
        `;
    })
    .join("");
};

// https://mjml.io/try-it-live/RMFzzVFADQ
const registrationMjml = (p: RegistrationTemplateParams) => {
  const { wettkampf, registrierung } = p;

  const subtitle = `${format(wettkampf.startDatum, "eeee, dd.MM.yyyy", { locale: de })} 
    in
    ${[wettkampf.veranstaltungsort?.plz, wettkampf.veranstaltungsort?.ort]
      .filter(Boolean)
      .join(" ")}`;

  return `
<mjml>
  <mj-body width="800px">
    <mj-section>
      <mj-column>
        <!-- Event Title -->
        <mj-text align="center" font-size="48px" letter-spacing="-1.2px" color="black" font-weight="800" font-family="inter, helvetica, arial">${p.wettkampf.name}</mj-text>
        <mj-text align="center" font-size="30px" letter-spacing="-0.75px" color="black" font-weight="400" font-family="inter, helvetica, arial">${subtitle}</mj-text>


        <mj-text font-size="16px" padding-top="48px" line-height="26px" color="#000" font-family="inter, helvetica, arial">
          Automatische Eingangsbestätigung der unten stehenden Meldung vom ${p.registrationDateTimeFormatted}.</mj-text>

        <!-- General Information -->
        <mj-divider border-color="hsl(214.3 31.8% 91.4%)" border-width="1px" />
        <mj-text font-size="20px" line-height="28px" color="#000" font-weight="600" font-family="inter, helvetica, arial">Allgemeine Informationen</mj-text>
        <mj-text font-size="16px" line-height="26px" color="#000" font-family="inter, helvetica, arial">
          <b>E-Mail-Adresse:</b> ${registrierung.email}<br />
          <b>Gliederung:</b> ${registrierung.gliederung}<br />
          <b>Ansprechpartner:</b> ${registrierung.ansprechpartner.name}<br />
          <b>Mobilnummer:</b> ${registrierung.ansprechpartner.telefon}
        </mj-text>

        <mj-text font-size="20px" line-height="28px" color="#000" font-weight="600" font-family="inter, helvetica, arial">Gebühren</mj-text>
        <mj-text font-size="16px" line-height="26px" color="#000" font-family="inter, helvetica, arial">
          <b>Kontoinhaber:</b> ${registrierung.gebuehren?.kontoinhaber}<br />
          <b>IBAN:</b> ${registrierung.gebuehren?.iban}
        </mj-text>

        <!-- Participants Information -->
        <mj-divider border-color="hsl(214.3 31.8% 91.4%)" border-width="1px" />
        <mj-text font-size="20px" line-height="28px" color="#000" font-weight="600" font-family="inter, helvetica, arial">Teilnehmer</mj-text>
        <mj-table padding-left="2px" padding-right="2px" font-family="inter, helvetica, arial" color="#000" font-size="14px" cellpadding="10">
          <tr style="border-bottom:1px solid #e2e8f0;text-align:left;color: hsl(215.4 16.3% 46.9%)">
            <th>Nr.</th>
            <th>Name</th>
            <th>Geburtsj.</th>
            <th>m/w</th>
            <th>Wertung</th>
          </tr>
           ${starter({ wettkampf, registrierung })}
        </mj-table>

        <!-- Volunteers Information -->
        <mj-divider border-color="hsl(214.3 31.8% 91.4%)" border-width="1px" />
        <mj-text font-size="20px" line-height="28px" color="#000" font-weight="600" font-family="inter, helvetica, arial">Kampfricher/Helfer</mj-text>
        <mj-table padding-left="2px" padding-right="2px" font-family="inter, helvetica, arial" color="#000" font-size="14px" cellpadding="10">
          <tr style="border-bottom:1px solid #e2e8f0;text-align:left;color: hsl(215.4 16.3% 46.9%)">
            <th>Name</th>
            <th>Qualif.</th>
          </tr>
          ${registrierung.volunteers?.volunteers?.map(
            (v) => `
          <tr>
            <td>${[v.vorname, v.nachname].filter(Boolean).join(" ")}</td>
            <td>${mapVolunteerQualification[v.qualifikation]}</td>
          </tr>
          `,
          )}
        </mj-table>

        ${
          !!registrierung.abfragenAntworten?.abfrageAntworten?.length
            ? `<mj-text font-size="20px" line-height="28px" color="#000" font-weight="600" font-family="inter, helvetica, arial">Abfragen</mj-text>
               <mj-table font-family="inter, helvetica, arial" color="#000" font-size="14px" cellpadding="10">
                 ${abfragen(registrierung.abfragenAntworten?.abfrageAntworten)}
               </mj-table>`
            : ""
        }

        <!-- Final Message -->
        <mj-divider padding-top="48px" border-color="hsl(214.3 31.8% 91.4%)" border-width="1px" />
        <mj-text align="center" font-size="16px" line-height="26px" color="#000" font-family="inter, helvetica, arial">
          Vielen Dank für deine Anmeldung.
        </mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>
`;
};

export const registrationHtml = (p: RegistrationTemplateParams) => {
  const template = registrationMjml(p);
  const { html } = mjml(template);
  return html;
};
