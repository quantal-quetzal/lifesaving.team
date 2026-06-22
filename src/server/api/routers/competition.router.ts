import { prisma } from "@/server/db";
import {
  addStartberechtigungenCoverPages,
  appendDocumentToPdf,
  fillPdfDocuments,
  type PdfFieldValues,
} from "@/server/athletes/pdf";
import { getPresignedGetUrl, getPresignedPutUrl } from "@/server/s3/s3";
import {
  certificateForStartberechtigung,
  toLocalGermanDate,
} from "@/utils/athletes";
import { ContentType } from "@/utils/contentTypes";
import { Landesverband } from "@/utils/landesverband";
import { TRPCError } from "@trpc/server";
import { format } from "date-fns";
import { PDFDocument } from "pdf-lib";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const competitionRouter = createTRPCRouter({
  createCompetitionSquad: organizationProcedure
    .input(z.object({ name: z.string(), year: z.number() }))
    .mutation(async ({ input, ctx }) => {
      return await prisma.competitionSquad.create({
        data: {
          name: input.name,
          year: input.year,
          organizationId: ctx.organizationId,
        },
      });
    }),
  deleteCompetitionSquad: organizationProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.$transaction([
        prisma.athleteCompetitionSquad.deleteMany({
          where: { competitionSquadId: input.id },
        }),
        prisma.competitionSquad.delete({
          where: {
            id: input.id,
            organizationId: ctx.organizationId,
          },
        }),
      ]);
    }),
  updateCompetitionSquad: organizationProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        athleteIds: z.array(z.string()).optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // First check if the competitionSquad and all athletes belong to the organization
      await prisma.competitionSquad.findUniqueOrThrow({
        where: { id: input.id, organizationId: ctx.organizationId },
      });
      if (input.athleteIds) {
        const athlete = await prisma.athlete.findMany({
          where: {
            id: { in: input.athleteIds },
            organizationId: ctx.organizationId,
          },
          select: { id: true },
        });
        if (
          athlete.length !== input.athleteIds.length ||
          !athlete.every((athlete) => input.athleteIds?.includes(athlete.id))
        ) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
      }

      return await prisma.$transaction(async () => {
        if (input.name) {
          await prisma.competitionSquad.update({
            where: { id: input.id, organizationId: ctx.organizationId },
            data: { name: input.name },
          });
        }
        if (input.athleteIds) {
          await prisma.athleteCompetitionSquad.deleteMany({
            where: { competitionSquadId: input.id },
          });
          await prisma.athleteCompetitionSquad.createMany({
            data: input.athleteIds.map((athleteId) => ({
              athleteId,
              competitionSquadId: input.id,
            })),
          });
        }
      });
    }),
  printStartberechtigungen: organizationProcedure
    .input(
      z.object({
        squadId: z.string(),
        athleteIds: z
          .array(z.string())
          .min(1)
          .refine((ids) => new Set(ids).size === ids.length),
        includeHealthDeclarations: z.boolean(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const squad = await prisma.competitionSquad.findUniqueOrThrow({
        where: { id: input.squadId, organizationId: ctx.organizationId },
        select: {
          id: true,
          name: true,
          year: true,
          athletes: {
            where: { athleteId: { in: input.athleteIds } },
            select: {
              athlete: {
                select: {
                  id: true,
                  name: true,
                  dateOfBirth: true,
                  passportPhotoKey: true,
                  orgEntryDate: true,
                  address: true,
                  certificates: true,
                  uploadedDocuments: {
                    where: {
                      verified: true,
                      type: "HEALTH_STATUS_SELF_CERTIFICATION",
                    },
                    orderBy: { signatureDate: "desc" },
                  },
                },
              },
            },
          },
        },
      });

      if (squad.athletes.length !== input.athleteIds.length) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const organization = await prisma.organization.findUniqueOrThrow({
        where: { id: ctx.organizationId },
        include: { dlrgGliederung: true },
      });
      const athletes = squad.athletes
        .map(({ athlete }) => athlete)
        .sort((a, b) => a.name.localeCompare(b.name, "de"));
      const healthDeclarationValidAfter = new Date(squad.year - 2, 11, 31);

      const documents = await Promise.all(
        athletes.map(async (athlete) => {
          const certificate = certificateForStartberechtigung({
            athlete,
            startberechtigungValidAt: new Date(squad.year, 11, 31),
          });
          const healthDeclaration = athlete.uploadedDocuments.find(
            (document) => document.signatureDate > healthDeclarationValidAfter,
          );
          let healthDeclarationBytes: Uint8Array | undefined;
          if (input.includeHealthDeclarations && healthDeclaration) {
            const response = await fetch(
              await getPresignedGetUrl({ key: healthDeclaration.s3Key }),
            );
            if (!response.ok) {
              throw new Error("Failed to download health declaration");
            }
            healthDeclarationBytes = new Uint8Array(
              await response.arrayBuffer(),
            );
          }

          const fieldValues: PdfFieldValues = {
            Landesverband: organization.dlrgGliederung
              .landesverband as Landesverband,
            Bezirk: organization.dlrgGliederung.bezirk,
            Gliederung: organization.dlrgGliederung.name,
            Wettkampfjahr: squad.year.toString(),
            Name: athlete.name,
            Vorname: "",
            "geb. am_af_date": athlete.dateOfBirth
              ? format(athlete.dateOfBirth, "dd.MM.yyyy")
              : "",
            Straße: [
              athlete.address?.addressLine1,
              athlete.address?.addressLine2,
            ]
              .filter(Boolean)
              .join(", "),
            PLZ: athlete.address?.zipCode ?? "",
            Ort: [athlete.address?.city, athlete.address?.country]
              .filter(Boolean)
              .join(", "),
            Eintritt_af_date: athlete.orgEntryDate
              ? format(athlete.orgEntryDate, "dd.MM.yyyy")
              : "",
            Abzeichen: certificate?.main.type,
            "abgelegt am_af_date": certificate?.main.date
              ? format(toLocalGermanDate(certificate.main.date), "dd.MM.yyyy")
              : undefined,
            "Kombinierte Übung am_af_date": certificate?.kombi?.date
              ? format(toLocalGermanDate(certificate.kombi.date), "dd.MM.yyyy")
              : undefined,
            "Datum der Untersuchung / Erklärung_af_date": healthDeclaration
              ? format(healthDeclaration.signatureDate, "dd.MM.yyyy")
              : "",
            Tauglich: "ja",
            Foto_af_image: athlete.passportPhotoKey
              ? await getPresignedGetUrl({ key: athlete.passportPhotoKey })
              : "",
          };

          return {
            fieldValues,
            healthDeclarationBytes,
            coverRow: {
              name: athlete.name,
              dateOfBirth: athlete.dateOfBirth
                ? format(athlete.dateOfBirth, "dd.MM.yyyy")
                : "",
              checks: {
                orgEntryDate: !!athlete.orgEntryDate,
                address:
                  !!athlete.address?.addressLine1 &&
                  !!athlete.address?.zipCode &&
                  !!athlete.address?.city,
                dateOfBirth: !!athlete.dateOfBirth,
                photo: !!athlete.passportPhotoKey,
                certificate: !!certificate,
                healthDeclaration: !!healthDeclaration,
              },
            },
          };
        }),
      );
      const startberechtigungen = await fillPdfDocuments({
        fieldValues: documents.map(({ fieldValues }) => fieldValues),
      });
      const combinedPdf = await PDFDocument.create();
      await addStartberechtigungenCoverPages({
        target: combinedPdf,
        title: `Startberechtigungen ${squad.name} ${squad.year}`,
        rows: documents.map(({ coverRow }) => coverRow),
      });

      for (const [index, startberechtigung] of startberechtigungen.entries()) {
        await appendDocumentToPdf({
          target: combinedPdf,
          documentBytes: startberechtigung,
        });

        const healthDeclarationBytes = documents[index]?.healthDeclarationBytes;
        if (healthDeclarationBytes) {
          await appendDocumentToPdf({
            target: combinedPdf,
            documentBytes: healthDeclarationBytes,
          });
        }
      }

      const pdfBytes = await combinedPdf.save();
      const fileName = `startberechtigungen-${squad.name
        .normalize("NFKD")
        .replace(/[^a-zA-Z0-9]+/g, "-")
        .replace(/^-|-$/g, "")}-${squad.year}.pdf`.toLowerCase();
      const { key, url: uploadUrl } = await getPresignedPutUrl({
        organizationId: ctx.organizationId,
        folder: `competition-squads/${squad.id}`,
        mime: ContentType.PDF,
      });
      const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        body: new Uint8Array(pdfBytes).buffer,
        headers: { "Content-Type": ContentType.PDF },
      });
      if (!uploadResponse.ok) throw new Error("Failed to upload PDF");

      return {
        fileName,
        downloadUrl: await getPresignedGetUrl({
          key,
          downloadFileName: fileName,
        }),
      };
    }),
  getAllCompetitionSquads: organizationProcedure.query(async ({ ctx }) => {
    return await prisma.competitionSquad.findMany({
      where: { organizationId: ctx.organizationId },
    });
  }),
  getCompetitionSquadById: organizationProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const getDec31TwoYearsAgo = (inputDate: Date): Date =>
        new Date(inputDate.getFullYear() - 2, 11, 31);

      const squad = await prisma.competitionSquad.findUniqueOrThrow({
        where: { id: input.id, organizationId: ctx.organizationId },
        select: {
          id: true,
          name: true,
          year: true,
          athletes: {
            where: {
              athlete: { organizationId: ctx.organizationId },
            },
            select: {
              athlete: {
                select: {
                  id: true,
                  name: true,
                  dateOfBirth: true,
                  gender: true,
                  passportPhotoKey: true,
                  orgEntryDate: true,
                  address: {
                    select: {
                      addressLine1: true,
                      addressLine2: true,
                      zipCode: true,
                      city: true,
                      country: true,
                    },
                  },
                  certificates: true,
                  uploadedDocuments: {
                    where: { verified: true },
                  },
                },
              },
            },
          },
        },
      });

      const result: Omit<typeof squad, "athletes"> & {
        athletes: ((typeof squad)["athletes"][number]["athlete"] & {
          passportPhotoGetUrl: string | null;
          validHealthCertificate: boolean;
          validRequiredCertificate: boolean;
        })[];
      } = { ...squad, athletes: [] };
      for (const a of squad.athletes) {
        const athlete = a.athlete;

        const abzeichen = certificateForStartberechtigung({
          athlete,
          startberechtigungValidAt: new Date(squad.year, 11, 31),
        });

        result.athletes.push({
          ...athlete,
          passportPhotoGetUrl: athlete.passportPhotoKey
            ? await getPresignedGetUrl({
                key: athlete.passportPhotoKey,
              })
            : null,
          validHealthCertificate: !!athlete.uploadedDocuments.filter(
            (doc) =>
              doc.type === "HEALTH_STATUS_SELF_CERTIFICATION" &&
              doc.signatureDate > new Date(squad.year - 2, 11, 31),
          ).length,
          validRequiredCertificate: !!abzeichen,
        });
      }

      return result;
    }),
});
