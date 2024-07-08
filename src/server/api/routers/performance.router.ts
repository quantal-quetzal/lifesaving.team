import { prisma } from "@/server/db";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const performanceRouter = createTRPCRouter({
  create: organizationProcedure
    .input(
      z.object({
        athleteId: z.bigint(),
        dateTime: z.date(),
        disciplineId: z.bigint(),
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
  delete: organizationProcedure
    .input(z.object({ id: z.bigint() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.performance.findFirstOrThrow({
        where: {
          id: input.id,
          athlete: { organizationId: ctx.organizationId },
        },
      });
      await prisma.performance.delete({ where: { id: input.id } });
    }),
  allForAthlete: organizationProcedure
    .input(z.object({ athleteId: z.bigint() }))
    .query(async ({ input, ctx }) => {
      await prisma.athlete.findUniqueOrThrow({
        where: { id: input.athleteId, organizationId: ctx.organizationId },
      });
      return await prisma.performance.findMany({
        where: { athleteId: input.athleteId },
        include: { discipline: true },
        orderBy: { dateTime: "desc" },
      });
    }),
});
