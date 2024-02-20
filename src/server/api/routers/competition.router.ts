import { prisma } from "@/server/db";
import { fetchAndStoreRss } from "@/server/rss/rss";
import { getPresignedGetUrl } from "@/server/s3/s3";
import { certificateForStartberechtigung } from "@/utils/athletes";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const competitionRouter = createTRPCRouter({
  competitionFeed: organizationProcedure
    .input(z.object({ after: z.date() }))
    .query(async ({ input }) => {
      await fetchAndStoreRss({
        url: "https://rettungssport.com/wettkampf/feed",
      });

      return prisma.rssItem.findMany({
        where: {
          eventDate: { gte: input.after },
        },
        orderBy: {
          eventDate: "asc",
        },
        select: {
          id: true,
          title: true,
          pubDate: true,
          creator: true,
          eventDate: true,
        },
      });
    }),
  competitionFeedItemById: organizationProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      return prisma.rssItem.findUnique({
        where: { id: input.id },
        select: {
          id: true,
          title: true,
          pubDate: true,
          creator: true,
          content: true,
          link: true,
          eventDate: true,
        },
      });
    }),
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
    .input(z.object({ id: z.number() }))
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
        id: z.number(),
        name: z.string().optional(),
        athleteIds: z.array(z.number()).optional(),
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
  getAllCompetitionSquads: organizationProcedure.query(async ({ ctx }) => {
    return await prisma.competitionSquad.findMany({
      where: { organizationId: ctx.organizationId },
    });
  }),
  getCompetitionSquadById: organizationProcedure
    .input(z.object({ id: z.number() }))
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
