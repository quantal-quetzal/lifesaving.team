import { prisma } from "@/server/db";
import { generateTrainingSessionsFormSeries } from "@/server/trainings/generateTrainingSessionsFormSeries";
import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const trainingSessionRouter = createTRPCRouter({
  getById: organizationProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      return prisma.trainingSession.findUnique({
        where: { id: input.id },
        include: {
          plan: true,
          attendance: {
            include: {
              athlete: true,
            },
          },
        },
      });
    }),
  create: organizationProcedure
    .input(
      z.object({
        start: z.date(),
        name: z.string().nullable().optional(),
        location: z.string().nullable().optional(),
        durationMinutes: z.number().int(),
        trainingSeriesId: z.string().nullable().optional(),
        trainingGroupId: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      // First, try to find a matching session in the database to avoid double-creation
      const foundTrainingSession =
        input.trainingSeriesId && input.trainingGroupId
          ? await prisma.trainingSession.findFirst({
              where: {
                start: input.start,
                trainingSeriesId: input.trainingSeriesId,
                trainingGroupId: input.trainingGroupId,
              },
            })
          : null;

      if (foundTrainingSession) {
        return { id: foundTrainingSession.id };
      }

      return prisma.trainingSession.create({
        data: {
          start: input.start,
          originalStart: input.start,
          name: input.name,
          location: input.location,
          durationMinutes: input.durationMinutes,
          series: input.trainingSeriesId
            ? { connect: { id: input.trainingSeriesId } }
            : undefined,
          trainingGroup: { connect: { id: input.trainingGroupId } },
        },
        select: {
          id: true,
        },
      });
    }),
  update: organizationProcedure
    .input(
      z.object({
        id: z.string(),
        start: z.date().optional(),
        name: z.string().nullable().optional(),
        location: z.string().nullable().optional(),
        durationMinutes: z.number().int().optional(),
        plan: z
          .object({
            plan: z.string().optional().nullable(),
            planMarkdown: z.string().optional().nullable(),
            totalDistanceMeters: z.number().int().optional().nullable(),
          })
          .optional(),
        attendingAthleteIds: z.array(z.string()).optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const transactions: Prisma.PrismaPromise<any>[] = [
        prisma.trainingSession.update({
          where: { id: input.id },
          data: {
            start: input.start,
            name: input.name,
            location: input.location,
            durationMinutes: input.durationMinutes,
            plan: input.plan
              ? {
                  upsert: {
                    create: {
                      plan: input.plan.plan,
                      planMarkdown: input.plan.planMarkdown,
                      totalDistanceMeters: input.plan.totalDistanceMeters,
                    },
                    update: {
                      plan: input.plan.plan,
                      planMarkdown: input.plan.planMarkdown,
                      totalDistanceMeters: input.plan.totalDistanceMeters,
                    },
                  },
                }
              : undefined,
          },
        }),
      ];

      // Process attendances only if 'attendingAthleteIds' is provided
      const attendingAthleteIds = input.attendingAthleteIds;
      if (attendingAthleteIds) {
        const currentAttendances = await prisma.attendance.findMany({
          where: {
            trainingSessionId: input.id,
          },
          select: {
            athleteId: true,
          },
        });

        const currentAttendingAthleteIds = currentAttendances.map(
          (attendance) => attendance.athleteId,
        );

        const idsToRemove = currentAttendingAthleteIds.filter(
          (id) => !attendingAthleteIds.includes(id),
        );
        const idsToAdd = attendingAthleteIds.filter(
          (id) => !currentAttendingAthleteIds.includes(id),
        );

        // Deletion transactions
        idsToRemove.forEach((id) =>
          transactions.push(
            prisma.attendance.deleteMany({
              where: {
                trainingSessionId: input.id,
                athleteId: id,
              },
            }),
          ),
        );

        // Creation transactions
        idsToAdd.forEach((id) =>
          transactions.push(
            prisma.attendance.create({
              data: {
                trainingSessionId: input.id,
                athleteId: id,
              },
            }),
          ),
        );
      }

      return prisma.$transaction(transactions);
    }),
  allTrainingSessions: organizationProcedure
    .input(
      z.object({
        pastDays: z.number().default(8),
        max: z.number().int(),
        trainingGroupId: z.string(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const series = await prisma.trainingSeries.findMany({
        where: {
          AND: [
            {
              trainingGroup: {
                id: input.trainingGroupId,
                organizationId: ctx.organizationId,
              },
            },
            { OR: [{ end: null }, { end: { gte: new Date() } }] },
          ],
        },
        include: { recurring: true },
      });

      const generatedTrainingSessions = series.flatMap((s) =>
        generateTrainingSessionsFormSeries({ series: s, maxEvents: input.max }),
      );

      const lastGeneratedTrainingSessionStart = generatedTrainingSessions
        .map((trainingSession) => trainingSession.start)
        .reduce((prev, curr) => {
          return !prev || curr > prev ? curr : prev;
        });

      const firstPastDate = new Date();
      firstPastDate.setDate(firstPastDate.getDate() - input.pastDays);

      const trainingSessionsFromDatabase =
        await prisma.trainingSession.findMany({
          select: {
            id: true,
            name: true,
            location: true,
            durationMinutes: true,
            start: true,
            originalStart: true,
            trainingSeriesId: true,
            trainingGroupId: true,
            plan: true,
            attendance: {
              select: {
                id: true,
                athlete: {
                  select: {
                    id: true,
                  },
                },
              },
            },
          },
          where: {
            trainingGroupId: input.trainingGroupId,
            originalStart: {
              lte: lastGeneratedTrainingSessionStart,
              gte: firstPastDate,
            },
          },
        });

      const mergedTrainingSessions = generatedTrainingSessions.reduce(
        (accum, current) => {
          // Check if a session with the same start time and seriesID already exists in the database
          const dbTrainingSession = trainingSessionsFromDatabase.find(
            (trainingSession) => {
              return (
                trainingSession.originalStart.getTime() ===
                  current.originalStart.getTime() &&
                trainingSession.trainingSeriesId === current.trainingSeriesId &&
                trainingSession.trainingGroupId === current.trainingGroupId
              );
            },
          );

          // If a corresponding session exists in the database, use that; otherwise, use the generated practice
          if (dbTrainingSession) {
            // Check if it's already in accum (in case of multiple matches); if not, add it.
            if (
              !accum.find(
                (trainingSession) =>
                  trainingSession.originalStart.getTime() ===
                    current.originalStart.getTime() &&
                  trainingSession.trainingSeriesId ===
                    dbTrainingSession.trainingSeriesId &&
                  trainingSession.trainingGroupId === current.trainingGroupId,
              )
            ) {
              accum.push(dbTrainingSession);
            }
          } else {
            accum.push(current);
          }

          return accum;
        },
        [...trainingSessionsFromDatabase],
      ); // Start with trainingSessionsFromDatabase as initial value of accumulator

      // Sort by the start attribute in ascending order
      mergedTrainingSessions.sort(
        (a, b) => a.start.getTime() - b.start.getTime(),
      );

      return mergedTrainingSessions;
    }),
});
