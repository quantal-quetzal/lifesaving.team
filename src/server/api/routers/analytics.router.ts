import { prisma } from "@/server/db";
import { ChartModels, chartConfigSchema } from "@/utils/analytics";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";
export const analyticsRouter = createTRPCRouter({
  performances: organizationProcedure
    .input(
      z.object({
        athleteIds: z.array(z.string()),
        disciplineId: z.string(),
      }),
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
  charts: organizationProcedure.query(async ({ ctx }) => {
    const charts = await prisma.charts.findMany({
      where: {
        userId: ctx.session.user.id,
        organizationId: ctx.organizationId,
      },
      select: {
        id: true,
        model: true,
        rank: true,
        config: true,
      },
      orderBy: { rank: "asc" },
    });

    return charts.map((chart) => ({
      ...chart,
      config: chartConfigSchema.parse(chart.config),
    }));
  }),
  chartById: organizationProcedure
    .input(
      z.object({
        id: z.string(),
      }),
    )
    .query(async ({ input, ctx }) => {
      const chart = await prisma.charts.findUniqueOrThrow({
        where: {
          id: input.id,
          userId: ctx.session.user.id,
          organizationId: ctx.organizationId,
        },
        select: {
          id: true,
          model: true,
          rank: true,
          config: true,
        },
      });

      return {
        ...chart,
        config: chartConfigSchema.parse(chart.config),
      };
    }),
  deleteChart: organizationProcedure
    .input(
      z.object({
        id: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.charts.delete({
        where: {
          id: input.id,
          organizationId: ctx.organizationId,
          userId: ctx.session.user.id,
        },
      });
    }),
  updateChart: organizationProcedure
    .input(
      z.object({
        id: z.string(),
        config: chartConfigSchema,
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.charts.update({
        where: {
          id: input.id,
          organizationId: ctx.organizationId,
          userId: ctx.session.user.id,
        },
        data: {
          config: input.config,
          rank: 1,
        },
      });
    }),
  newChart: organizationProcedure
    .input(
      z.object({
        model: z.enum(ChartModels),
        config: chartConfigSchema,
      }),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.charts.create({
        data: {
          model: input.model,
          config: input.config,
          rank: 1,
          organizationId: ctx.organizationId,
          userId: ctx.session.user.id,
        },
      });
    }),
});
