import mjml from "mjml";

type ErrorTemplateParams = {
  error: Error;
  context?: string;
  additionalData?: Record<string, unknown>;
};

const errorMjml = ({ error, context, additionalData }: ErrorTemplateParams) => {
  return `
<mjml>
  <mj-body width="800px">
    <mj-section>
      <mj-column>
        <!-- Error Header -->
        <mj-text align="center" font-size="24px" color="#D32F2F" font-weight="700" font-family="helvetica, arial, sans">
          Fehler Benachrichtigung
        </mj-text>
        
        <mj-text font-size="16px" padding-top="24px" line-height="26px" color="#333333" font-family="helvetica, arial, sans">
          Ein Fehler ist im System aufgetreten. Bitte prüfen Sie die Details unten und unternehmen Sie entsprechende Maßnahmen.
        </mj-text>

        <!-- Error Information -->
        <mj-divider border-color="#E2E8F0" border-width="1px" />
        <mj-text font-size="20px" line-height="28px" color="#000" font-weight="600" font-family="helvetica, arial, sans">
          Fehlerdetails
        </mj-text>
        <mj-text font-size="16px" line-height="26px" color="#000" font-family="helvetica, arial, sans">
          <b>Fehlermeldung:</b> ${error.message}<br />
          <b>Fehlerstack:</b> <pre>${error.stack}</pre><br />
          ${context ? `<b>Zusätzlicher Kontext:</b> ${context}<br />` : ""}
          ${
            additionalData
              ? `<b>Zusätzliche Daten:</b> <pre>${JSON.stringify(additionalData, null, 2)}</pre>`
              : ""
          }
        </mj-text>

        <!-- Final Message -->
        <mj-divider padding-top="24px" border-color="#E2E8F0" border-width="1px" />
        <mj-text align="center" font-size="16px" line-height="26px" color="#000" font-family="helvetica, arial, sans">
          Bitte analysieren Sie den Fehler und unternehmen Sie erforderliche Schritte.
        </mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>
`;
};

export const errorHtml = (params: ErrorTemplateParams) => {
  const template = errorMjml(params);
  const { html } = mjml(template);
  return html;
};
