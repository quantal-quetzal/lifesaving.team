import { randomBytes } from "node:crypto";
import { format } from "date-fns";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { prisma } from "@/server/db";
import { fillPdf, type PdfFieldValues } from "@/server/athletes/pdf";
import { certificateForStartberechtigung, toLocalGermanDate } from "@/utils/athletes";
import { Landesverband } from "@/utils/landesverband";
import { getPresignedGetUrl } from "@/server/s3/s3";
import { bakeSignedDocuments, createHealthDraft, downloadBytes, sha256, uploadPdf } from "@/server/signatures/documents";
import { createTransport } from "@/server/mail/mail";
import { signedDocumentsHtml } from "@/server/mail/templates/signedDocuments";
import { createTRPCRouter, organizationAdminProcedure, organizationProcedure, publicProcedure } from "../trpc";

const tokenSchema = z.string().min(40).max(200);
const signatureSchema = z.string().startsWith("data:image/png;base64,").max(2_000_000);
const newToken = () => randomBytes(32).toString("base64url");
const tokenHash = (token: string) => sha256(token);
const date = (value: Date | null | undefined) => value ? format(value, "dd.MM.yyyy") : "";
const filenamePart = (value: string) => value.replace(/[^a-z0-9äöüß]+/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
const packetSnapshotSchema = z.object({
  athlete: z.object({
    name: z.string(),
    dateOfBirth: z.string().nullable(),
    orgEntryDate: z.string().nullable(),
    passportPhotoKey: z.string().nullable(),
    address: z.object({
      addressLine1: z.string(),
      addressLine2: z.string(),
      zipCode: z.string(),
      city: z.string(),
      country: z.string(),
    }).nullable(),
  }),
  certificate: z.object({
    main: z.object({ type: z.string(), date: z.string() }),
    kombi: z.object({ date: z.string() }).nullable(),
  }).nullable(),
  organization: z.object({
    dlrgGliederung: z.object({
      landesverband: z.string(),
      bezirk: z.string(),
      name: z.string(),
    }),
  }),
});

export const signatureRouter = createTRPCRouter({
  publish: organizationProcedure.input(z.object({ squadId: z.string(), athleteIds: z.array(z.string()).min(1) })).mutation(async ({ input, ctx }) => {
    const squad = await prisma.competitionSquad.findUniqueOrThrow({
      where: { id: input.squadId, organizationId: ctx.organizationId },
      include: { athletes: { where: { athleteId: { in: input.athleteIds } }, include: { athlete: { include: { address: true, certificates: true } } } } },
    });
    if (squad.athletes.length !== new Set(input.athleteIds).size) throw new TRPCError({ code: "FORBIDDEN" });
    const organization = await prisma.organization.findUniqueOrThrow({ where: { id: ctx.organizationId }, include: { dlrgGliederung: true } });
    const expiresAt = new Date(Date.now() + 14 * 86400_000);
    const links = [];
    for (const { athlete } of squad.athletes) {
      const certificate = certificateForStartberechtigung({ athlete, startberechtigungValidAt: new Date(squad.year, 11, 31) });
      const snapshot = {
        athlete: { id: athlete.id, name: athlete.name, dateOfBirth: athlete.dateOfBirth?.toISOString() ?? null, orgEntryDate: athlete.orgEntryDate?.toISOString() ?? null, address: athlete.address, passportPhotoKey: athlete.passportPhotoKey },
        certificate: certificate ? { main: { type: certificate.main.type, date: certificate.main.date.toISOString() }, kombi: certificate.kombi ? { date: certificate.kombi.date.toISOString() } : null } : null,
        squad: { id: squad.id, name: squad.name, year: squad.year },
        organization: { name: organization.name, dlrgGliederung: organization.dlrgGliederung },
      };
      const fields: PdfFieldValues = {
        Landesverband: organization.dlrgGliederung.landesverband as Landesverband, Bezirk: organization.dlrgGliederung.bezirk,
        Gliederung: organization.dlrgGliederung.name, Wettkampfjahr: String(squad.year), Name: athlete.name, Vorname: "",
        "geb. am_af_date": date(athlete.dateOfBirth), Straße: [athlete.address?.addressLine1, athlete.address?.addressLine2].filter(Boolean).join(", "),
        PLZ: athlete.address?.zipCode ?? "", Ort: [athlete.address?.city, athlete.address?.country].filter(Boolean).join(", "), Eintritt_af_date: date(athlete.orgEntryDate),
        Abzeichen: certificate?.main.type, "abgelegt am_af_date": certificate?.main.date ? date(toLocalGermanDate(certificate.main.date)) : undefined,
        "Kombinierte Übung am_af_date": certificate?.kombi?.date ? date(toLocalGermanDate(certificate.kombi.date)) : undefined,
        "Datum der Untersuchung / Erklärung_af_date": "", Tauglich: "ja",
        Foto_af_image: athlete.passportPhotoKey ? await getPresignedGetUrl({ key: athlete.passportPhotoKey }) : "",
      };
      const startBytes = await fillPdf({ fieldValues: fields });
      const healthBytes = await createHealthDraft({ name: athlete.name, dateOfBirth: date(athlete.dateOfBirth), street: fields.Straße, city: [fields.PLZ, fields.Ort].filter(Boolean).join(" ") });
      const folder = `signature-packets/${squad.id}/${athlete.id}`;
      const [startDraft, healthDraft] = await Promise.all([uploadPdf(ctx.organizationId, `${folder}/drafts`, startBytes), uploadPdf(ctx.organizationId, `${folder}/drafts`, healthBytes)]);
      const token = newToken();
      await prisma.signaturePacket.updateMany({ where: { organizationId: ctx.organizationId, athleteId: athlete.id, squad: { year: squad.year }, status: { in: ["AWAITING_SIGNATURES", "READY_FOR_REVIEW", "REJECTED"] } }, data: { status: "REVOKED" } });
      const previous = await prisma.signaturePacket.aggregate({ where: { organizationId: ctx.organizationId, athleteId: athlete.id, squad: { year: squad.year } }, _max: { revision: true } });
      const requiresGuardian = !athlete.dateOfBirth || athlete.dateOfBirth > new Date(squad.year - 18, 11, 31);
      const packet = await prisma.signaturePacket.create({ data: {
        organizationId: ctx.organizationId, squadId: squad.id, athleteId: athlete.id, createdByUserId: ctx.session.user.id,
        expiresAt, tokenHash: tokenHash(token), revision: (previous._max.revision ?? 0) + 1, requiresGuardian,
        sourceSnapshot: snapshot, sourceHash: sha256(JSON.stringify(snapshot)), startDraftKey: startDraft.key, startDraftHash: startDraft.hash, healthDraftKey: healthDraft.key, healthDraftHash: healthDraft.hash,
        auditEvents: { create: { type: "PUBLISHED", data: { expiresAt: expiresAt.toISOString() } } },
      } });
      links.push({ packetId: packet.id, athleteId: athlete.id, athleteName: athlete.name, token, expiresAt });
    }
    return links;
  }),

  listForSquad: organizationProcedure.input(z.object({ squadId: z.string() })).query(async ({ input, ctx }) => {
    const squad = await prisma.competitionSquad.findUniqueOrThrow({ where: { id: input.squadId, organizationId: ctx.organizationId }, select: { year: true, athletes: { select: { athleteId: true } } } });
    return prisma.signaturePacket.findMany({
      where: { organizationId: ctx.organizationId, athleteId: { in: squad.athletes.map(({ athleteId }) => athleteId) }, squad: { year: squad.year } },
      orderBy: [{ athlete: { name: "asc" } }, { createdAt: "desc" }],
      include: { athlete: { select: { name: true } }, signatures: true, documents: true },
    });
  }),

  athleteDocuments: organizationProcedure.input(z.object({ athleteId: z.string() })).query(async ({ input, ctx }) => {
    const documents = await prisma.signedAthleteDocument.findMany({ where: { athleteId: input.athleteId, organizationId: ctx.organizationId, packet: { status: "APPROVED" } }, orderBy: { signedAt: "desc" } });
    return Promise.all(documents.map(async document => ({ ...document, url: await getPresignedGetUrl({ key: document.s3Key }) })));
  }),

  regenerateLink: organizationProcedure.input(z.object({ packetId: z.string() })).mutation(async ({ input, ctx }) => {
    const token = newToken();
    const packet = await prisma.signaturePacket.update({ where: { id: input.packetId, organizationId: ctx.organizationId, status: "AWAITING_SIGNATURES" }, data: { tokenHash: tokenHash(token), expiresAt: new Date(Date.now() + 14 * 86400_000), auditEvents: { create: { type: "LINK_REGENERATED" } } }, include: { athlete: { select: { name: true } } } });
    return { token, athleteName: packet.athlete.name, expiresAt: packet.expiresAt };
  }),

  publicPacket: publicProcedure.input(z.object({ token: tokenSchema })).query(async ({ input }) => {
    const packet = await prisma.signaturePacket.findUnique({ where: { tokenHash: tokenHash(input.token) }, include: { athlete: { select: { name: true } }, squad: { select: { name: true, year: true } }, organization: { select: { name: true } } } });
    if (!packet) throw new TRPCError({ code: "NOT_FOUND" });
    if (packet.expiresAt < new Date() || packet.status !== "AWAITING_SIGNATURES") throw new TRPCError({ code: "BAD_REQUEST", message: "Dieser Link ist abgelaufen oder wurde bereits verwendet." });
    const parsedSnapshot = packetSnapshotSchema.safeParse(packet.sourceSnapshot);
    const snapshot = parsedSnapshot.success ? parsedSnapshot.data : null;
    return {
      athleteName: packet.athlete.name,
      squadName: packet.squad.name,
      year: packet.squad.year,
      organizationName: packet.organization.name,
      requiresGuardian: packet.requiresGuardian,
      expiresAt: packet.expiresAt,
      summary: snapshot ? {
        landesverband: snapshot.organization.dlrgGliederung.landesverband,
        bezirk: snapshot.organization.dlrgGliederung.bezirk,
        gliederung: snapshot.organization.dlrgGliederung.name,
        athleteName: snapshot.athlete.name,
        dateOfBirth: snapshot.athlete.dateOfBirth,
        address: snapshot.athlete.address,
        orgEntryDate: snapshot.athlete.orgEntryDate,
        certificate: snapshot.certificate,
        photoUrl: snapshot.athlete.passportPhotoKey
          ? await getPresignedGetUrl({ key: snapshot.athlete.passportPhotoKey })
          : null,
      } : null,
    };
  }),

  sign: publicProcedure.input(z.object({ token: tokenSchema, healthHasRestrictions: z.boolean(), healthRestrictions: z.string().trim().max(1000).optional(), athleteName: z.string().trim().min(2).max(255), athleteSignature: signatureSchema, guardianName: z.string().trim().min(2).max(255).optional(), guardianSignature: signatureSchema.optional(), copyEmail: z.string().trim().email("Bitte eine gültige E-Mail-Adresse eingeben.").max(255).optional(), confirmed: z.literal(true) }).superRefine((v, ctx) => { if (v.healthHasRestrictions && !v.healthRestrictions) ctx.addIssue({ code: "custom", message: "Bitte Einschränkungen beschreiben", path: ["healthRestrictions"] }); })).mutation(async ({ input }) => {
    const packet = await prisma.signaturePacket.findUnique({ where: { tokenHash: tokenHash(input.token) }, include: { squad: true, athlete: { select: { name: true } }, organization: { select: { name: true } } } });
    if (!packet || packet.status !== "AWAITING_SIGNATURES" || packet.expiresAt < new Date()) throw new TRPCError({ code: "BAD_REQUEST", message: "Dieser Link ist abgelaufen oder wurde bereits verwendet." });
    if (packet.requiresGuardian && (!input.guardianName || !input.guardianSignature)) throw new TRPCError({ code: "BAD_REQUEST", message: "Die Unterschrift eines Elternteils ist erforderlich." });
    const now = new Date();
    const baked = await bakeSignedDocuments({ startBytes: await downloadBytes(packet.startDraftKey), healthBytes: await downloadBytes(packet.healthDraftKey), athleteSignature: input.athleteSignature, guardianSignature: input.guardianSignature, signerDate: format(now, "dd.MM.yyyy"), restrictions: input.healthHasRestrictions ? input.healthRestrictions! : null });
    const folder = `signature-packets/${packet.squadId}/${packet.athleteId}/final`;
    const [start, health] = await Promise.all([uploadPdf(packet.organizationId, folder, baked.start), uploadPdf(packet.organizationId, folder, baked.health)]);
    await prisma.signaturePacket.update({ where: { id: packet.id, status: "AWAITING_SIGNATURES" }, data: {
      status: "READY_FOR_REVIEW", completedAt: now, healthHasRestrictions: input.healthHasRestrictions, healthRestrictions: input.healthRestrictions,
      signatures: { create: [{ role: "ATHLETE", signerName: input.athleteName, signedAt: now }, ...(input.guardianName ? [{ role: "GUARDIAN" as const, signerName: input.guardianName, signedAt: now }] : [])] },
      documents: { create: [{ organizationId: packet.organizationId, athleteId: packet.athleteId, type: "START_AUTHORIZATION", s3Key: start.key, sha256: start.hash, signedAt: now, validUntil: new Date(packet.squad.year, 11, 31) }, { organizationId: packet.organizationId, athleteId: packet.athleteId, type: "HEALTH_SELF_DECLARATION", s3Key: health.key, sha256: health.hash, signedAt: now, validUntil: new Date(now.getFullYear() + 2, now.getMonth(), now.getDate()) }] },
      auditEvents: { create: { type: "SIGNED", data: { roles: input.guardianName ? ["ATHLETE", "GUARDIAN"] : ["ATHLETE"], healthHasRestrictions: input.healthHasRestrictions } } },
    } });
    let emailSent = false;
    if (input.copyEmail) {
      try {
        const transporter = createTransport();
        const safeName = filenamePart(packet.athlete.name || input.athleteName);
        await transporter.sendMail({
          to: input.copyEmail,
          from: '"Livesaving Team App" <app@lifesaving.team>',
          subject: `Unterschriebene Startberechtigung für ${packet.athlete.name}`,
          html: signedDocumentsHtml({
            athleteName: packet.athlete.name,
            organizationName: packet.organization.name,
            year: packet.squad.year,
          }),
          text: [
            `Hallo,`,
            ``,
            `anbei findest du die gerade unterschriebenen Dokumente für ${packet.athlete.name}:`,
            `- Startberechtigung ${packet.squad.year}`,
            `- Selbsterklärung zum Gesundheitszustand`,
            ``,
            `Die Dokumente wurden an ${packet.organization.name} zur Prüfung übermittelt.`,
            ``,
            `Viele Grüße`,
            `Lifesaving Team`,
          ].join("\n"),
          attachments: [
            {
              filename: `startberechtigung-${packet.squad.year}-${safeName}.pdf`,
              content: Buffer.from(baked.start),
              contentType: "application/pdf",
            },
            {
              filename: `selbsterklaerung-gesundheit-${safeName}.pdf`,
              content: Buffer.from(baked.health),
              contentType: "application/pdf",
            },
          ],
        });
        emailSent = true;
      } catch (error) {
        console.error("Failed to send signed document copy", error);
      }
    }
    return { success: true, emailSent, emailRequested: !!input.copyEmail };
  }),

  reviewDetails: organizationAdminProcedure.input(z.object({ packetId: z.string() })).query(async ({ input, ctx }) => {
    const packet = await prisma.signaturePacket.findUniqueOrThrow({ where: { id: input.packetId, organizationId: ctx.organizationId }, include: { athlete: { select: { name: true } }, signatures: true, documents: true, auditEvents: { orderBy: { createdAt: "asc" } } } });
    return { ...packet, documents: await Promise.all(packet.documents.map(async d => ({ ...d, url: await getPresignedGetUrl({ key: d.s3Key }) }))) };
  }),

  review: organizationAdminProcedure.input(z.object({ packetId: z.string(), approve: z.boolean(), reason: z.string().trim().max(1000).optional() })).mutation(async ({ input, ctx }) => {
    if (!input.approve && !input.reason) throw new TRPCError({ code: "BAD_REQUEST", message: "Bitte einen Grund angeben." });
    return prisma.signaturePacket.update({ where: { id: input.packetId, organizationId: ctx.organizationId, status: "READY_FOR_REVIEW" }, data: { status: input.approve ? "APPROVED" : "REJECTED", reviewedAt: new Date(), reviewedByUserId: ctx.session.user.id, rejectionReason: input.approve ? null : input.reason, auditEvents: { create: { type: input.approve ? "APPROVED" : "REJECTED", data: input.reason ? { reason: input.reason } : undefined } } } });
  }),
});
