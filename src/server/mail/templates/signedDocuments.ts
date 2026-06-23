import mjml from "mjml";

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const signedDocumentsMjml = ({
  athleteName,
  organizationName,
  year,
}: {
  athleteName: string;
  organizationName: string;
  year: number;
}) => `<mjml>
  <mj-body background-color="#f8fafc">
    <mj-section padding-bottom="0">
      <mj-column>
        <mj-image src="https://www.lifesaving.team/logo_plain.png" width="45px" alt="Lifesaving Team Logo" />
        <mj-text align="center" font-size="24px" color="#000" font-weight="600" font-family="helvetica, arial, sans">Lifesaving Team</mj-text>
      </mj-column>
    </mj-section>
    <mj-section background-color="#ffffff" border-radius="12px" padding="24px">
      <mj-column>
        <mj-text font-size="20px" color="#111827" font-weight="700" font-family="helvetica, arial, sans">
          Deine unterschriebenen Dokumente
        </mj-text>
        <mj-text font-size="15px" line-height="1.5" color="#334155" font-family="helvetica, arial, sans">
          Hallo,<br /><br />
          anbei findest du die gerade unterschriebenen Dokumente für <strong>${escapeHtml(athleteName)}</strong>.
        </mj-text>
        <mj-table font-family="helvetica, arial, sans" font-size="14px" color="#334155">
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Organisation</td>
            <td style="padding: 8px 0; font-weight: 600;">${escapeHtml(organizationName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Wettkampfjahr</td>
            <td style="padding: 8px 0; font-weight: 600;">${year}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;">Anhänge</td>
            <td style="padding: 8px 0; font-weight: 600;">Startberechtigung und Selbsterklärung zum Gesundheitszustand</td>
          </tr>
        </mj-table>
        <mj-text font-size="14px" line-height="1.5" color="#64748b" font-family="helvetica, arial, sans">
          Die Dokumente wurden außerdem an ${escapeHtml(organizationName)} zur Prüfung übermittelt.
        </mj-text>
      </mj-column>
    </mj-section>
    <mj-section padding-top="0">
      <mj-column>
        <mj-text align="center" font-size="12px" line-height="1.4" color="#94a3b8" font-family="helvetica, arial, sans">
          Diese E-Mail wurde verschickt, weil beim Unterschreiben eine Kopie per E-Mail angefordert wurde.
        </mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>`;

export const signedDocumentsHtml = ({
  athleteName,
  organizationName,
  year,
}: {
  athleteName: string;
  organizationName: string;
  year: number;
}) => {
  const template = signedDocumentsMjml({ athleteName, organizationName, year });
  const { html } = mjml(template);
  return html;
};
