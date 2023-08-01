import { prisma } from "@/server/db";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const analyticsRouter = createTRPCRouter({
  performances: organizationProcedure
    .input(
      z.object({
        athleteIds: z.array(z.number()),
        disciplineId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      const performances = await prisma.performance.findMany({
        select: {
          id: true,
          dateTime: true,
          measuredValue: true,
          location: true,
          info: true,
          athleteId: true,
          disciplineId: true,
        },
        where: {
          athlete: {
            id: { in: input.athleteIds },
            organizationId: ctx.organizationId,
          },
          discipline: {
            id: input.disciplineId,
            OR: [{ global: true }, { organizationId: ctx.organizationId }],
          },
        },
      });

      const discipline = await prisma.discipline.findFirstOrThrow({
        where: {
          id: input.disciplineId,
          OR: [{ global: true }, { organizationId: ctx.organizationId }],
        },
      });

      const athletes = await prisma.athlete.findMany({
        select: {
          id: true,
          name: true,
          dateOfBirth: true,
        },
        where: {
          id: { in: input.athleteIds },
          organizationId: ctx.organizationId,
        },
      });

      return {
        athletes,
        performances,
        discipline,
      };
    }),
});
