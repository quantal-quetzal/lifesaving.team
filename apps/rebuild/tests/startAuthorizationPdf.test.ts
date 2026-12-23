import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, it } from "node:test";
import { PDFDocument } from "pdf-lib";
import type {
  Athlete,
  AthleteCertificate,
} from "../src/features/athletes/model";
import {
  addStartAuthorizationCoverPages,
  createCombinedStartAuthorizationPdf,
  createStartAuthorizationPdf,
  getStartAuthorizationPdfFields,
  type StartAuthorizationPdfInput,
} from "../src/features/athletes/startAuthorizationPdf";

const athlete: Athlete = {
  id: "athlete-1",
  organizationId: "org-1",
  name: "Alex Beispiel",
  dateOfBirth: "2008-02-29",
  gender: "UNKNOWN",
  address: {
    addressLine1: "Hafenstraße 3",
    addressLine2: "2. OG",
    zipCode: "12345",
    city: "Kiel",
    country: "Deutschland",
  },
  organizationEntryDate: "2015-09-01",
  passportPhotoUrl: null,
  passportPhotoMimeType: null,
  archived: false,
};

const certificate: AthleteCertificate = {
  id: "certificate-1",
  organizationId: "org-1",
  athleteId: "athlete-1",
  type: "DRSA Silber",
  date: "2025-03-04",
  examLocation: "Kiel",
  examinerId: null,
};

const input: StartAuthorizationPdfInput = {
  athlete,
  organization: {
    id: "org-1",
    name: "DLRG Kiel",
    isPersonal: false,
    landesverband: "Schleswig-Holstein",
    bezirk: "Kiel",
    gliederung: "Ortsgruppe Kiel",
  },
  year: 2026,
  healthDeclarationValid: true,
  qualifyingCertificate: {
    certificate,
    combinedExercise: {
      ...certificate,
      id: "certificate-2",
      type: "DRSA Silber Kombi",
      date: "2025-12-01",
    },
  },
};

describe("start authorization PDF", () => {
  it("maps athlete, organization, competition year, and combined badge fields", () => {
    assert.deepEqual(getStartAuthorizationPdfFields(input), {
      name: "Alex Beispiel",
      street: "Hafenstraße 3, 2. OG",
      district: "Kiel",
      organization: "Ortsgruppe Kiel",
      year: "2026",
      postalCode: "12345",
      city: "Kiel, Deutschland",
      dateOfBirth: "29.02.2008",
      entryDate: "01.09.2015",
      badgeType: "DRSA Silber",
      badgeDate: "04.03.2025",
      combinedExerciseDate: "01.12.2025",
      landesverband: "Schleswig-Holstein",
    });
  });

  it("fills and flattens the original template into a valid single-page PDF", async () => {
    const template = await readFile(
      new URL(
        "../public/forms/start-authorization-template.pdf",
        import.meta.url,
      ),
    );
    const output = await createStartAuthorizationPdf(
      new Uint8Array(template),
      input,
    );
    const pdf = await PDFDocument.load(output);

    assert.equal(pdf.getPageCount(), 1);
    assert.equal(pdf.getForm().getFields().length, 0);
    assert.ok(output.byteLength > template.byteLength / 2);
  });

  it("embeds a PNG passport photo in the template photo frame", async () => {
    const [template, photoBytes] = await Promise.all([
      readFile(
        new URL(
          "../public/forms/start-authorization-template.pdf",
          import.meta.url,
        ),
      ),
      readFile(new URL("./fixtures/athlete-photo.png", import.meta.url)),
    ]);
    const photoUrl = URL.createObjectURL(
      new Blob([new Uint8Array(photoBytes)], { type: "image/png" }),
    );

    try {
      const output = await createStartAuthorizationPdf(
        new Uint8Array(template),
        {
          ...input,
          athlete: {
            ...athlete,
            passportPhotoUrl: photoUrl,
            passportPhotoMimeType: "image/png",
          },
        },
      );
      const withoutPhoto = await createStartAuthorizationPdf(
        new Uint8Array(template),
        input,
      );
      const pdf = await PDFDocument.load(output);
      assert.equal(pdf.getPageCount(), 1);
      assert.ok(output.byteLength > withoutPhoto.byteLength);
    } finally {
      URL.revokeObjectURL(photoUrl);
    }
  });

  it("embeds a JPEG passport photo in the template photo frame", async () => {
    const [template, photoBytes] = await Promise.all([
      readFile(
        new URL(
          "../public/forms/start-authorization-template.pdf",
          import.meta.url,
        ),
      ),
      readFile(new URL("./fixtures/athlete-photo.jpg", import.meta.url)),
    ]);
    const photoUrl = URL.createObjectURL(
      new Blob([new Uint8Array(photoBytes)], { type: "image/jpeg" }),
    );

    try {
      const output = await createStartAuthorizationPdf(
        new Uint8Array(template),
        {
          ...input,
          athlete: {
            ...athlete,
            passportPhotoUrl: photoUrl,
            passportPhotoMimeType: "image/jpeg",
          },
        },
      );
      const withoutPhoto = await createStartAuthorizationPdf(
        new Uint8Array(template),
        input,
      );
      const pdf = await PDFDocument.load(output);
      assert.equal(pdf.getPageCount(), 1);
      assert.ok(output.byteLength > withoutPhoto.byteLength);
    } finally {
      URL.revokeObjectURL(photoUrl);
    }
  });

  it("creates one ordered PDF page per selected squad member", async () => {
    const template = await readFile(
      new URL(
        "../public/forms/start-authorization-template.pdf",
        import.meta.url,
      ),
    );
    const output = await createCombinedStartAuthorizationPdf(
      new Uint8Array(template),
      [
        input,
        {
          ...input,
          athlete: { ...athlete, id: "athlete-2", name: "Sam Beispiel" },
          qualifyingCertificate: {
            ...input.qualifyingCertificate,
            certificate: {
              ...certificate,
              id: "certificate-3",
              athleteId: "athlete-2",
            },
            combinedExercise: null,
          },
        },
      ],
      "Küstenverein · Wettkampfjahr 2026",
    );
    const pdf = await PDFDocument.load(output);

    assert.equal(pdf.getPageCount(), 3);
    await assert.rejects(() =>
      createCombinedStartAuthorizationPdf(
        new Uint8Array(template),
        [],
        "Küstenverein",
      ),
    );
  });

  it("paginates cover tables without splitting roster rows", async () => {
    const pdf = await PDFDocument.create();
    await addStartAuthorizationCoverPages(
      pdf,
      "Küstenverein · Wettkampfjahr 2026",
      Array.from({ length: 28 }, (_, index) => ({
        ...input,
        athlete: {
          ...athlete,
          id: `athlete-${index}`,
          name: `Athlet ${index}`,
        },
      })),
    );
    assert.equal(pdf.getPageCount(), 2);
  });
});
