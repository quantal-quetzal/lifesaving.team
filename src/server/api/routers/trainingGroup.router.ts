import { prisma } from "@/server/db";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const trainingGroupRouter = createTRPCRouter({
  allTrainingGroups: organizationProcedure.input(z.object({ organizationId: z.string() })).query(async ({ ctx, input }) => {
    if (input.organizationId !== ctx.organizationId) throw new TRPCError({ code: "NOT_FOUND" });
    return prisma.trainingGroup.findMany({
      where: { organizationId: ctx.organizationId },
      select: {
        id: true,
        name: true,
        description: true,
      },
    });
  }),
  getById: organizationProcedure
    .input(z.object({ id: z.string(), organizationId: z.string() }))
    .query(({ input, ctx }) => {
      if (input.organizationId !== ctx.organizationId) throw new TRPCError({ code: "NOT_FOUND" });
      return prisma.trainingGroup.findFirst({
        where: { id: input.id, organizationId: ctx.organizationId },
        select: {
          id: true,
          name: true,
          description: true,
          athletes: {
            select: {
              id: true,
              athlete: {
                select: {
                  id: true,
                  name: true,
                  dateOfBirth: true,
                  gender: true,
                },
              },
            },
          },
        },
      });
    }),
  create: organizationProcedure
    .input(z.object({ name: z.string(), description: z.string() }))
    .mutation(async ({ input, ctx }) => {
      return prisma.trainingGroup.create({
        data: {
          name: input.name,
          description: input.description,
          organization: {
            connect: { id: ctx.organizationId },
          },
        },
      });
    }),
  update: organizationProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().optional(),
        description: z.string().optional(),
        athleteIds: z.array(z.string()).optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      return prisma.$transaction(async (tx) => {
        const group = await tx.trainingGroup.findFirst({ where: { id: input.id, organizationId: ctx.organizationId }, select: { id: true } });
        if (!group) throw new TRPCError({ code: "NOT_FOUND" });
        if (input.athleteIds) {
          const ids = [...new Set(input.athleteIds)];
          const athletes = await tx.athlete.findMany({ where: { id: { in: ids }, organizationId: ctx.organizationId }, select: { id: true } });
          if (athletes.length !== ids.length) throw new TRPCError({ code: "BAD_REQUEST" });
          await tx.athleteTrainingGroup.deleteMany({ where: { trainingGroupId: group.id, athleteId: { notIn: ids } } });
          const existing = await tx.athleteTrainingGroup.findMany({ where: { trainingGroupId: group.id }, select: { athleteId: true } });
          const present = new Set(existing.map(({ athleteId }) => athleteId));
          const added = ids.filter((id) => !present.has(id)).map((athleteId) => ({ athleteId, trainingGroupId: group.id }));
          if (added.length) await tx.athleteTrainingGroup.createMany({ data: added, skipDuplicates: true });
        }
        return tx.trainingGroup.update({ where: { id: group.id, organizationId: ctx.organizationId }, data: { name: input.name, description: input.description } });
      });
    }),
});
