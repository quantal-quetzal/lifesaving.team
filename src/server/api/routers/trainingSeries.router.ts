import { prisma } from "@/server/db";
import { Weekday, weekdayArrayToNumber } from "@/utils/weekdays";
import { MonthlyRecurring, RecursEvery } from "@/generated/prisma/enums";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const trainingSeriesRouter = createTRPCRouter({
  allTrainingSeries: organizationProcedure
    .input(z.object({ trainingGroupId: z.string() }))
    .query(async ({ input, ctx: { organizationId } }) => {
      return prisma.trainingSeries.findMany({
        where: {
          trainingGroupId: input.trainingGroupId,
        },
        select: {
          id: true,
          name: true,
          location: true,
          durationMinutes: true,
          start: true,
          end: true,
          recurring: true,
        },
      });
    }),
  create: organizationProcedure
    .input(
      z.object({
        trainingGroupId: z.string(),
        name: z.string(),
        location: z.string().optional(),
        durationMinutes: z.number(),
        start: z.date(),
        end: z.date().optional(),
        everyNumber: z.number(),
        every: z.nativeEnum(RecursEvery),
        daysOfWeek: z.array(z.nativeEnum(Weekday)),
        monthlyRecurring: z.nativeEnum(MonthlyRecurring).optional(),
      }),
    )
    .mutation(({ input, ctx: { organizationId } }) => {
      return prisma.trainingSeries.create({
        data: {
          trainingGroup: { connect: { id: input.trainingGroupId } },
          name: input.name,
          location: input.location,
          durationMinutes: input.durationMinutes,
          start: input.start,
          end: input.end,
          recurring: {
            create: {
              everyNumber: input.everyNumber,
              every: input.every,
              daysOfWeek: weekdayArrayToNumber(input.daysOfWeek),
              monthlyRecurring: input.monthlyRecurring,
            },
          },
        },
      });
    }),
  delete: organizationProcedure
    .input(
      z.object({
        trainingSeriesId: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const trainingSeries = await prisma.trainingSeries.findUniqueOrThrow({
        where: {
          id: input.trainingSeriesId,
          trainingGroup: { organizationId: ctx.organizationId },
        },
        select: { id: true },
      });
      await prisma.trainingSeries.delete({
        where: { id: trainingSeries.id },
      });
    }),
});
