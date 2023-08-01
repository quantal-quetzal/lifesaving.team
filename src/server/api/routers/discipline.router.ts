import { prisma } from "@/server/db";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const Unit = {
  METERS: "METERS",
};

export const MeasuredUnit = {
  HUNDREDTH_OF_A_SECOND: "HUNDREDTH_OF_A_SECOND",
};

export const disciplineRouter = createTRPCRouter({
  all: organizationProcedure
    .input(z.object({ own: z.boolean() }).optional())
    .query(({ input, ctx }) => {
      if (input?.own) {
        return prisma.discipline.findMany({
          where: { organizationId: ctx.organizationId },
        });
      } else {
        return prisma.discipline.findMany({
          where: {
            OR: [{ organizationId: ctx.organizationId }, { global: true }],
          },
        });
      }
    }),
  create: organizationProcedure
    .input(
      z.object({
        value: z.number(),
        unit: z.nativeEnum(Unit),
        what: z.string(),
        measuredUnit: z.nativeEnum(MeasuredUnit),
        lowerIsBetter: z.boolean(),
        laneLengthMeters: z
          .number()
          .refine((meters) => [25, 50].includes(meters)),
      })
    )
    .mutation(async ({ input, ctx }) => {
      prisma.discipline.create({
        data: {
          organizationId: ctx.organizationId,
          value: input.value,
          unit: input.unit,
          what: input.what,
          measuredUnit: input.measuredUnit,
          lowerIsBetter: input.lowerIsBetter,
          laneLengthMeters: input.laneLengthMeters,
          global: false,
        },
      });
    }),
  delete: organizationProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const discipline = await prisma.discipline.findFirstOrThrow({
        where: { id: input.id, organizationId: ctx.organizationId },
        include: { performances: true },
      });

      if (discipline.performances.length) {
        throw new Error(
          "Cannot delete discipline, there are existing performances."
        );
      }

      await prisma.discipline.delete({
        where: { id: input.id, organizationId: ctx.organizationId },
      });
    }),
  archive: organizationProcedure
    .input(z.object({ id: z.number(), archive: z.boolean() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.discipline.findFirstOrThrow({
        where: { id: input.id, organizationId: ctx.organizationId },
      });

      await prisma.discipline.update({
        where: { id: input.id, organizationId: ctx.organizationId },
        data: { archived: input.archive },
      });
    }),
});
