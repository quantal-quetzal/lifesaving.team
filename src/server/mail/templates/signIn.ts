import mjml from "mjml";

// https://mjml.io/try-it-live/RMFzzVFADQ
const signInMjml = ({ link }: { link: string }) => `<mjml>
  <mj-body>
    <mj-section>
      <mj-column>
        <mj-image src="https://www.lifesaving.team/logo_plain.png" width="45px" alt="Lifesaving Team Logo" />
        <mj-text align="center" font-size="24px" color="rgb(56 28 103)" font-weight="600" font-family="inter, helvetica, arial">Lifesaving Team</mj-text>
        <mj-text align="center" font-size="14px" line-height="1.3" color="hsl(215.4 16.3% 46.9%)" font-weight="400" font-family="inter, helvetica, arial">Melde dich mit Klick auf den Button an.</mj-text>
        <mj-button border-radius="7px" font-size="14px" width="200px" background-color="hsl(222.2 47.4% 11.2%/.9)" font-weight="600" href="${link}">Log in</mj-button>
        <mj-text align="center" font-size="14px" line-height="1.3" color="hsl(215.4 16.3% 46.9%)" font-weight="400" font-family="inter, helvetica, arial">Falls du diese E-Mail nicht angefragt hast, kannst du sie einfach ignorieren.</mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>`;

export const signInHtml = ({ link }: { link: string }) => {
  const template = signInMjml({ link });
  const { html } = mjml(template);
  return html;
};
