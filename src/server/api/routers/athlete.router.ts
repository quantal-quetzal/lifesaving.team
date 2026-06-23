import { fillPdf } from "@/server/athletes/pdf";
import { prisma } from "@/server/db";
import {
  deleteObject,
  getPresignedGetUrl,
  getPresignedPutUrl,
} from "@/server/s3/s3";
import {
  certificateForStartberechtigung,
  toLocalGermanDate,
} from "@/utils/athletes";
import { ContentType } from "@/utils/contentTypes";
import { Landesverband } from "@/utils/landesverband";
import { Gender } from "@/generated/prisma/enums";
import { format } from "date-fns";
import { z } from "zod";
import {
  createTRPCRouter,
  organizationAdminProcedure,
  organizationProcedure,
} from "../trpc";

export const athleteRouter = createTRPCRouter({
  allAthletes: organizationProcedure
    .input(
      z.object({ includeArchived: z.boolean().default(false) }).default({}),
    )
    .query(async ({ input, ctx }) => {
      const athletes = await prisma.athlete.findMany({
        where: {
          organization: { id: ctx.organizationId },
          archived: input.includeArchived ? undefined : false,
        },
        select: {
          id: true,
          name: true,
          archived: true,
          dateOfBirth: true,
          gender: true,
          passportPhotoKey: true,
        },
      });

      const result: (Omit<(typeof athletes)[number], "dateOfBirth"> & {
        dateOfBirth: string | undefined;
        passportPhotoGetUrl: string | null;
      })[] = [];
      for (const athlete of athletes) {
        result.push({
          ...athlete,
          dateOfBirth: athlete.dateOfBirth?.toISOString().split("T")[0],
          passportPhotoGetUrl: athlete.passportPhotoKey
            ? await getPresignedGetUrl({
                key: athlete.passportPhotoKey,
              })
            : null,
        });
      }

      return result;
    }),
  getById: organizationProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const athlete = await prisma.athlete.findUnique({
        select: {
          id: true,
          name: true,
          archived: true,
          dateOfBirth: true,
          gender: true,
          passportPhotoKey: true,
          orgEntryDate: true,
          address: {
            select: {
              id: true,
              addressLine1: true,
              addressLine2: true,
              zipCode: true,
              city: true,
              country: true,
            },
          },
        },
        where: { id: input.id, organization: { id: ctx.organizationId } },
      });
      if (!athlete) return null;
      return {
        ...athlete,
        dateOfBirth: athlete.dateOfBirth?.toISOString().split("T")[0],
        orgEntryDate: athlete.orgEntryDate?.toISOString().split("T")[0],
        passportPhotoGetUrl: athlete.passportPhotoKey
          ? await getPresignedGetUrl({
              key: athlete.passportPhotoKey,
            })
          : null,
      };
    }),
  getLatestCompetitionSquad: organizationProcedure
    .input(z.object({ athleteId: z.string() }))
    .query(async ({ input, ctx }) => {
      return await prisma.competitionSquad.findFirst({
        where: {
          organizationId: ctx.organizationId,
          athletes: {
            some: {
              athleteId: input.athleteId,
              athlete: { organizationId: ctx.organizationId },
            },
          },
        },
        orderBy: [{ year: "desc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          year: true,
        },
      });
    }),
  getContactsByAthleteId: organizationProcedure
    .input(z.object({ athleteId: z.string() }))
    .query(async ({ input, ctx }) => {
      const contacts = await prisma.athleteContact.findMany({
        where: {
          athlete: {
            id: input.athleteId,
            organization: { id: ctx.organizationId },
          },
        },
        select: {
          id: true,
          name: true,
          emails: true,
          phones: true,
        },
      });
      return contacts;
    }),
  getContactId: organizationProcedure
    .input(z.object({ athleteContactId: z.string() }))
    .query(async ({ input, ctx }) => {
      const contact = await prisma.athleteContact.findUniqueOrThrow({
        where: {
          id: input.athleteContactId,
          athlete: {
            organization: { id: ctx.organizationId },
          },
        },
        select: {
          id: true,
          name: true,
          emails: true,
          phones: true,
        },
      });
      return contact;
    }),
  createAthleteContact: organizationProcedure
    .input(
      z.object({
        athleteId: z.string(),
        contact: z.object({
          name: z.string().nullish(),
          phone: z.string().nullish(),
          email: z.string().nullish(),
        }),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.athleteContact.create({
        data: {
          athlete: {
            connect: {
              id: input.athleteId,
              organizationId: ctx.organizationId,
            },
          },
          name: input.contact.name ?? undefined,
          phones: input.contact.phone
            ? { create: [{ number: input.contact.phone }] }
            : undefined,
          emails: input.contact.email
            ? { create: [{ email: input.contact.email }] }
            : undefined,
        },
      });
    }),
  updateAthleteContact: organizationProcedure
    .input(
      z.object({
        athleteContactId: z.string(),
        name: z.string().nullish(),
        phone: z.string().nullish(),
        email: z.string().nullish(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // TODO: Find a more elegant way than to delete and insert in two steps
      await prisma.$transaction([
        prisma.athleteContact.update({
          where: {
            id: input.athleteContactId,
            athlete: { organizationId: ctx.organizationId },
          },
          data: {
            phones: { deleteMany: {} },
            emails: { deleteMany: {} },
          },
        }),
        prisma.athleteContact.update({
          where: {
            id: input.athleteContactId,
            athlete: { organizationId: ctx.organizationId },
          },
          data: {
            name: input.name ?? undefined,
            phones: input.phone
              ? { create: [{ number: input.phone }] }
              : undefined,
            emails: input.email
              ? { create: [{ email: input.email }] }
              : undefined,
          },
        }),
      ]);
    }),
  deleteAthleteContact: organizationProcedure
    .input(z.object({ athleteContactId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.athleteContact.delete({
        where: {
          id: input.athleteContactId,
          athlete: { organizationId: ctx.organizationId },
        },
      });
    }),
  printStartberechtigung: organizationProcedure
    .input(
      z.object({ athleteId: z.string(), wettkampfjahr: z.string().optional() }),
    )
    .mutation(async ({ input, ctx }) => {
      const athlete = await prisma.athlete.findUniqueOrThrow({
        where: {
          id: input.athleteId,
          organization: { id: ctx.organizationId },
        },
        include: {
          address: true,
          certificates: true,
          uploadedDocuments: {
            where: { verified: true },
          },
        },
      });

      const organization = await prisma.organization.findUniqueOrThrow({
        where: { id: ctx.organizationId },
        include: {
          dlrgGliederung: true,
        },
      });

      const abzeichen = certificateForStartberechtigung({ athlete });

      const minSignatureDate = new Date();
      minSignatureDate.setFullYear(new Date().getFullYear() - 2);

      const latestHealthCertificate = athlete.uploadedDocuments
        .filter(
          (doc) =>
            doc.type === "HEALTH_STATUS_SELF_CERTIFICATION" &&
            doc.signatureDate > minSignatureDate,
        )
        .sort((a, b) => (a.signatureDate > b.signatureDate ? -1 : 1))[0];

      const pdfBytes: Uint8Array = await fillPdf({
        fieldValues: {
          Landesverband: organization.dlrgGliederung
            .landesverband as Landesverband,
          Bezirk: organization.dlrgGliederung.bezirk,
          Gliederung: organization.dlrgGliederung.name,
          Wettkampfjahr: input.wettkampfjahr ?? format(new Date(), "yyyy"),
          Name: athlete.name,
          Vorname: "",
          "geb. am_af_date": athlete.dateOfBirth
            ? format(athlete.dateOfBirth, "dd.MM.yyyy")
            : "",
          Straße: [athlete.address?.addressLine1, athlete.address?.addressLine2]
            .filter(Boolean)
            .join(", "),
          PLZ: athlete.address?.zipCode ?? "",
          Ort: [athlete.address?.city, athlete.address?.country]
            .filter(Boolean)
            .join(", "),
          Eintritt_af_date: athlete.orgEntryDate
            ? format(athlete.orgEntryDate, "dd.MM.yyyy")
            : "",
          Abzeichen: abzeichen?.main.type,
          "abgelegt am_af_date": abzeichen?.main.date
            ? format(toLocalGermanDate(abzeichen.main.date), "dd.MM.yyyy")
            : undefined,
          "Kombinierte Übung am_af_date": abzeichen?.kombi?.date
            ? format(toLocalGermanDate(abzeichen.kombi.date), "dd.MM.yyyy")
            : undefined,
          "Datum der Untersuchung / Erklärung_af_date":
            latestHealthCertificate?.signatureDate
              ? format(latestHealthCertificate?.signatureDate, "dd.MM.yyyy")
              : "",
          Tauglich: "ja",
          Foto_af_image: athlete.passportPhotoKey
            ? await getPresignedGetUrl({
                key: athlete.passportPhotoKey,
              })
            : "",
        },
      });

      const { key, url: uploadUrl } = await getPresignedPutUrl({
        organizationId: ctx.organizationId,
        folder: `athletes/${input.athleteId}`,
        mime: ContentType.PDF,
      });
      const downloadUrl = await getPresignedGetUrl({ key });

      const response = await fetch(uploadUrl, {
        method: "PUT",
        body: new Uint8Array(pdfBytes).buffer,
        headers: {
          "Content-Type": "application/pdf",
        },
      });

      if (!response.ok) {
        console.error("Failed to upload PDF", response);
        throw new Error("Failed to upload PDF");
      }

      return { downloadUrl };
    }),
  getPassportPhotoGetUrl: organizationProcedure
    .input(z.object({ athleteId: z.string() }))
    .query(async ({ input, ctx }) => {
      const athlete = await prisma.athlete.findUnique({
        select: {
          id: true,
          passportPhotoKey: true,
        },
        where: {
          id: input.athleteId,
          organization: { id: ctx.organizationId },
        },
      });
      if (!athlete) return null;
      return athlete.passportPhotoKey
        ? await getPresignedGetUrl({
            key: athlete.passportPhotoKey,
          })
        : null;
    }),
  getPassportPhotoPutUrl: organizationProcedure
    .input(z.object({ athleteId: z.string(), contentType: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const athlete = await prisma.athlete.findUniqueOrThrow({
        select: { id: true, passportPhotoKey: true },
        where: {
          id: input.athleteId,
          organization: { id: ctx.organizationId },
        },
      });

      if (athlete.passportPhotoKey) {
        await deleteObject({ key: athlete.passportPhotoKey });
      }

      const { key, url } = await getPresignedPutUrl({
        organizationId: ctx.organizationId,
        folder: `athletes/${input.athleteId}`,
        mime: input.contentType as ContentType,
      });
      await prisma.athlete.update({
        where: {
          id: input.athleteId,
          organization: { id: ctx.organizationId },
        },
        data: { passportPhotoKey: key },
      });

      return url;
    }),
  delete: organizationAdminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      await prisma.athlete.delete({
        where: { id: input.id },
      });
    }),
  create: organizationProcedure
    .input(
      z.object({
        name: z.string(),
        dateOfBirth: z
          .string()
          .refine(
            (value) => {
              const regExp = /^(\d{4})-(\d{2})-(\d{2})$/;
              return regExp.test(value);
            },
            {
              message:
                "Invalid date format. Date must be in ISO 8601 format (YYYY-MM-DD).",
            },
          )
          .optional(),
        gender: z.nativeEnum(Gender),
        trainingGroupId: z.string().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const athlete = await prisma.athlete.create({
        data: {
          name: input.name,
          dateOfBirth: input.dateOfBirth
            ? new Date(input.dateOfBirth)
            : undefined,
          organization: {
            connect: { id: ctx.organizationId },
          },
          gender: input.gender,
        },
      });

      if (input.trainingGroupId) {
        const group = await prisma.trainingGroup.findUniqueOrThrow({
          where: {
            id: input.trainingGroupId,
            organization: { id: ctx.organizationId },
          },
        });

        await prisma.athleteTrainingGroup.create({
          data: {
            athleteId: athlete.id,
            trainingGroupId: group.id,
          },
        });
      }
    }),
  update: organizationProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        archived: z.boolean().optional(),
        dateOfBirth: z
          .string()
          .refine(
            (value) => {
              const regExp = /^(\d{4})-(\d{2})-(\d{2})$/;
              return regExp.test(value);
            },
            {
              message:
                "Invalid date format. Date must be in ISO 8601 format (YYYY-MM-DD).",
            },
          )
          .optional(),
        gender: z.nativeEnum(Gender).optional(),
        address: z
          .object({
            addressLine1: z.string().optional(),
            addressLine2: z.string().optional(),
            zipCode: z.string().optional(),
            city: z.string().optional(),
            country: z.string().optional(),
          })
          .optional(),
        orgEntryDate: z
          .string()
          .refine(
            (value) => {
              const regExp = /^(\d{4})-(\d{2})-(\d{2})$/;
              return regExp.test(value);
            },
            {
              message:
                "Invalid date format. Date must be in ISO 8601 format (YYYY-MM-DD).",
            },
          )
          .optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.athlete.update({
        where: { id: input.id, organization: { id: ctx.organizationId } },
        data: {
          name: input.name,
          archived: input.archived,
          dateOfBirth: input.dateOfBirth
            ? new Date(input.dateOfBirth)
            : undefined,
          gender: input.gender,
          address: {
            upsert: input.address
              ? {
                  create: {
                    addressLine1: input.address.addressLine1 ?? "",
                    addressLine2: input.address.addressLine2 ?? "",
                    zipCode: input.address.zipCode ?? "",
                    city: input.address.city ?? "",
                    country: input.address.country ?? "Deutschland",
                  },
                  update: {
                    addressLine1: input.address.addressLine1,
                    addressLine2: input.address.addressLine2,
                    zipCode: input.address.zipCode,
                    city: input.address.city,
                  },
                }
              : undefined,
          },
          orgEntryDate: input.orgEntryDate
            ? new Date(input.orgEntryDate)
            : undefined,
        },
      });
    }),
  createPerformance: organizationProcedure
    .input(
      z.object({
        athleteId: z.string(),
        dateTime: z.date(),
        disciplineId: z.string(),
        measuredValue: z.number().int().gt(0),
        location: z.string(),
        info: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.athlete.findFirstOrThrow({
        where: { id: input.athleteId, organizationId: ctx.organizationId },
      });
      await prisma.discipline.findFirstOrThrow({
        where: {
          id: input.disciplineId,
          OR: [{ organizationId: ctx.organizationId }, { global: true }],
        },
      });
      await prisma.performance.create({
        data: {
          athleteId: input.athleteId,
          dateTime: input.dateTime,
          disciplineId: input.disciplineId,
          measuredValue: input.measuredValue,
          location: input.location,
          info: input.info,
        },
      });
    }),
  deletePerformance: organizationProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.performance.findFirstOrThrow({
        where: {
          id: input.id,
          athlete: { organizationId: ctx.organizationId },
        },
      });
      await prisma.performance.delete({ where: { id: input.id } });
    }),
});
