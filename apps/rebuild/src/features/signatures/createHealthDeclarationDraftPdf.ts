import { PDFDocument, PDFTextField, rgb } from "pdf-lib";
import type { Athlete } from "@/features/athletes/model";
import { formatPlainDate } from "@/features/athletes/dateInput";

export async function createHealthDeclarationDraftPdf(
  templateBytes: Uint8Array,
  athlete: Athlete,
) {
  const pdf = await PDFDocument.load(templateBytes);
  const form = pdf.getForm();
  try {
    form.removeField(form.getButton("Löschen"));
  } catch {
    // The DLRG template may not contain the reset button in all versions.
  }
  const values: Record<string, string> = {
    "Vor und Zuname": athlete.name,
    Geburtsdatum: formatPlainDate(athlete.dateOfBirth),
    "Straße und Hausnummer": [
      athlete.address?.addressLine1,
      athlete.address?.addressLine2,
    ]
      .filter(Boolean)
      .join(", "),
    "Postleitzahl und Wohnor t": [
      athlete.address?.zipCode,
      athlete.address?.city,
      athlete.address?.country,
    ]
      .filter(Boolean)
      .join(" "),
  };
  for (const [name, value] of Object.entries(values)) {
    try {
      const field = form.getField(name);
      if (field instanceof PDFTextField && value) field.setText(value);
    } catch {
      throw new Error(
        "Die Gesundheitsvorlage enthält nicht alle erwarteten Formularfelder.",
      );
    }
  }
  form.flatten();
  const page = pdf.getPages()[0];
  page.drawRectangle({
    x: 344,
    y: 793,
    width: 107,
    height: 23,
    color: rgb(1, 1, 1),
  });
  return pdf.save();
}
