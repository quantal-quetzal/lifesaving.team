import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import { createHealthDeclarationDraftPdf } from "../src/features/signatures/createHealthDeclarationDraftPdf.ts";
import type { Athlete } from "../src/features/athletes/model.ts";

test("health declaration draft fills and flattens the original DLRG template", async () => {
  const template = await readFile(
    new URL("../public/forms/health-declaration-template.pdf", import.meta.url),
  );
  const athlete: Athlete = {
    id: "athlete-1",
    organizationId: "organization-1",
    name: "Alex Beispiel",
    dateOfBirth: "2008-02-29",
    gender: "UNKNOWN",
    address: {
      addressLine1: "Musterstraße 1",
      addressLine2: "",
      zipCode: "12345",
      city: "Wettringen",
      country: "Deutschland",
    },
    organizationEntryDate: "2018-05-01",
    passportPhotoUrl: null,
    passportPhotoStorageId: null,
    passportPhotoMimeType: null,
    archived: false,
  };
  const bytes = await createHealthDeclarationDraftPdf(
    new Uint8Array(template),
    athlete,
  );
  const pdf = await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 1);
  assert.equal(pdf.getForm().getFields().length, 0);
});
