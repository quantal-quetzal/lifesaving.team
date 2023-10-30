import { priceFormatter } from "@/utils/price";
import mjml from "mjml";

interface Item {
  artNumber: string;
  description: string;
  price: number;
}

interface OrderCompleteParams {
  thanksText: string;
  items: Item[];
  totalAmount: number;
  supportEmail: string;
}

const orderComplete = ({
  thanksText,
  items,
  totalAmount,
  supportEmail,
}: OrderCompleteParams) => `<mjml>
<mj-head>
  <mj-attributes>
    <mj-all font-family="inter, helvetica, arial"></mj-all>
    <mj-text font-weight="400" font-size="14px" color="hsl(215.4 16.3% 46.9%)" line-height="24px"></mj-text>
  </mj-attributes>
</mj-head>

<mj-body background-color="#f4f4f4">

  <mj-section padding="20px 0">
    <mj-column width="600px">
      <mj-image src="https://www.lifesaving.team/logo_plain.png" width="45px" />
      <mj-text align="center" font-size="24px" color="rgb(56, 28, 103)" font-weight="600">Lifesaving Team</mj-text>
      <mj-text align="center">${thanksText}</mj-text>
      <mj-text align="center">Sofern nicht explizit anders angegeben müssen alle Artikel abgeholt werden. Es erfolgt kein Versand.</mj-text>

      <mj-table>
        <tr>
          <th style="text-align:left">Art.nr.</th>
          <th style="text-align:left">Bezeichnung</th>
          <th style="text-align:right">Preis</th>
        </tr>
        ${items
          .map(
            (item) => `
        <tr>
          <td>${item.artNumber}</td>
          <td>${item.description}</td>
          <td style="text-align:right">${priceFormatter.format(item.price)}</td>
        </tr>`
          )
          .join("")}
        <tr>
          <td colspan=3 style="padding: 15px 0 0 0"></td>
        </tr>
        <tr style="border-top: 1px solid black">
          <td colspan=2 style="font-weight: bold; text-align:right">Summe</td>
          <td style="font-weight: bold; text-align:right">${priceFormatter.format(
            totalAmount
          )}</td>
        </tr>
      </mj-table>

      <mj-text align="center" padding="20px 0">
        Du wirst in Kürze eine Rechnung erhalten. Bitte unternimm bis dahin keine Zahlungen oder weiteren Aktionen.
      </mj-text>

      <mj-text align="center" padding="20px 0">Bei Fragen zu deiner Bestellung, kontaktiere uns unter<br /><a href="mailto:${supportEmail}">${supportEmail}</a></mj-text>
    </mj-column>
  </mj-section>

  <mj-section>
    <mj-column>
      <mj-text font-size="12px" align="center">© 2023 Lifesaving Team</mj-text>
    </mj-column>
  </mj-section>

</mj-body>

</mjml>`;

export const orderCompleteHtml = (data: OrderCompleteParams) => {
  const template = orderComplete(data);
  const { html } = mjml(template);
  return html;
};
