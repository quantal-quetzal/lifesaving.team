"use node";

import { createHash } from "node:crypto";
import { ConvexError, v } from "convex/values";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { internal } from "./_generated/api";
import { action } from "./_generated/server";
import {
  getBerlinPlainDate,
  getHealthDeclarationValidUntil,
} from "../src/features/signatures/signatureState";

const hash = (bytes: Uint8Array) =>
  createHash("sha256").update(bytes).digest("hex");

function decodePng(value: string) {
  const prefix = "data:image/png;base64,";
  if (!value.startsWith(prefix) || value.length > 2_000_000)
    throw new ConvexError("INVALID_SIGNATURE_IMAGE");
  const bytes = new Uint8Array(
    Buffer.from(value.slice(prefix.length), "base64"),
  );
  if (!bytes.length) throw new ConvexError("INVALID_SIGNATURE_IMAGE");
  return bytes;
}

async function drawSignature(
  pdf: PDFDocument,
  page: ReturnType<PDFDocument["getPages"]>[number],
  bytes: Uint8Array,
  box: { x: number; y: number; width: number; height: number },
) {
  const image = await pdf.embedPng(bytes);
  const scale = Math.min(box.width / image.width, box.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  page.drawImage(image, {
    x: box.x + (box.width - width) / 2,
    y: box.y + (box.height - height) / 2,
    width,
    height,
  });
}

export const complete = action({
  args: {
    token: v.string(),
    athleteName: v.string(),
    athleteSignature: v.string(),
    guardianName: v.optional(v.string()),
    guardianSignature: v.optional(v.string()),
    healthHasRestrictions: v.boolean(),
    healthRestrictions: v.optional(v.string()),
    confirmed: v.boolean(),
  },
  handler: async (ctx, input) => {
    const signing = await ctx.runMutation(
      internal.signatures.beginSigning,
      input,
    );
    try {
      const [startBlob, healthBlob] = await Promise.all([
        ctx.storage.get(signing.startDraftStorageId),
        ctx.storage.get(signing.healthDraftStorageId),
      ]);
      if (!startBlob || !healthBlob)
        throw new Error("DRAFT_DOCUMENT_NOT_FOUND");
      const [start, health] = await Promise.all([
        PDFDocument.load(await startBlob.arrayBuffer()),
        PDFDocument.load(await healthBlob.arrayBuffer()),
      ]);
      const today = getBerlinPlainDate(new Date());
      const [year, month, day] = today.split("-");
      const signerDate = day + "." + month + "." + year;
      const athleteSignature = decodePng(signing.athleteSignature);
      const startFont = await start.embedFont(StandardFonts.Helvetica);
      const startPage = start.getPages()[0];
      startPage.drawText(signerDate, {
        x: 435,
        y: 386,
        size: 9,
        font: startFont,
      });
      startPage.drawText(signerDate, {
        x: 32,
        y: 82,
        size: 9,
        font: startFont,
      });
      await drawSignature(start, startPage, athleteSignature, {
        x: 92,
        y: 80,
        width: 183,
        height: 54,
      });
      const healthPage = health.getPages()[0];
      const healthFont = await health.embedFont(StandardFonts.Helvetica);
      healthPage.drawText("X", {
        x: 62,
        y: signing.healthHasRestrictions ? 531 : 550,
        size: 13,
        font: healthFont,
      });
      if (signing.healthRestrictions)
        healthPage.drawText(signing.healthRestrictions.slice(0, 170), {
          x: 63,
          y: 505,
          size: 8,
          maxWidth: 500,
          lineHeight: 10,
          font: healthFont,
        });
      healthPage.drawText(signerDate, {
        x: 61,
        y: 64,
        size: 8,
        font: healthFont,
      });
      await drawSignature(health, healthPage, athleteSignature, {
        x: 240,
        y: 49,
        width: 155,
        height: 42,
      });
      if (signing.guardianSignature) {
        const guardianSignature = decodePng(signing.guardianSignature);
        startPage.drawText(signerDate, {
          x: 300,
          y: 82,
          size: 9,
          font: startFont,
        });
        await drawSignature(start, startPage, guardianSignature, {
          x: 360,
          y: 80,
          width: 195,
          height: 54,
        });
        await drawSignature(health, healthPage, guardianSignature, {
          x: 410,
          y: 49,
          width: 145,
          height: 42,
        });
      }
      const [startBytes, healthBytes] = await Promise.all([
        start.save(),
        health.save(),
      ]);
      const [startSignedStorageId, healthSignedStorageId] = await Promise.all([
        ctx.storage.store(
          new Blob([new Uint8Array(startBytes)], { type: "application/pdf" }),
        ),
        ctx.storage.store(
          new Blob([new Uint8Array(healthBytes)], { type: "application/pdf" }),
        ),
      ]);
      await ctx.runMutation(internal.signatures.finishSigning, {
        packetId: signing.packetId,
        athleteName: signing.athleteName,
        guardianName: signing.guardianName,
        healthHasRestrictions: signing.healthHasRestrictions,
        healthRestrictions: signing.healthRestrictions,
        startSignedStorageId,
        healthSignedStorageId,
        startHash: hash(new Uint8Array(startBytes)),
        healthHash: hash(new Uint8Array(healthBytes)),
        healthValidUntil: getHealthDeclarationValidUntil(new Date()),
      });
      return { success: true };
    } catch (error) {
      await ctx.runMutation(internal.signatures.resetFailedSigning, {
        packetId: signing.packetId,
      });
      throw error;
    }
  },
});
