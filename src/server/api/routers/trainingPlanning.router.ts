import { Prisma } from "@/generated/prisma/client";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

const groupInput = z.object({ trainingGroupId: z.string().min(1), organizationId: z.string().min(1) });
const snapshotSchema = z.object({
  rootPlan: z.object({ kind: z.string(), title: z.string() }).passthrough(),
  subplans: z.array(z.object({ id: z.string(), parentId: z.string(), plan: z.record(z.unknown()) })).max(5000),
  activeNodeId: z.string(),
}).passthrough();
const saveInput = groupInput.extend({ id: z.string().uuid(), revision: z.number().int().min(0).nullable(), snapshot: snapshotSchema });

export const trainingPlanningRouter = createTRPCRouter({
  list: organizationProcedure.input(groupInput).query(async ({ ctx, input }) => {
    if (input.organizationId !== ctx.organizationId) throw new TRPCError({ code: "NOT_FOUND" });
    const group = await ctx.prisma.trainingGroup.findFirst({ where: { id: input.trainingGroupId, organizationId: ctx.organizationId }, select: { id: true, name: true } });
    if (!group) throw new TRPCError({ code: "NOT_FOUND" });
    const projects = await ctx.prisma.trainingPlanningProject.findMany({ where: { trainingGroupId: group.id }, orderBy: { updatedAt: "desc" } });
    return { group, projects };
  }),
  save: organizationProcedure.input(saveInput).mutation(async ({ ctx, input }) => {
    if (input.organizationId !== ctx.organizationId) throw new TRPCError({ code: "NOT_FOUND" });
    const group = await ctx.prisma.trainingGroup.findFirst({ where: { id: input.trainingGroupId, organizationId: ctx.organizationId }, select: { id: true } });
    if (!group) throw new TRPCError({ code: "NOT_FOUND" });
    const serialized = JSON.stringify(input.snapshot);
    if (serialized.length > 2_000_000) throw new TRPCError({ code: "PAYLOAD_TOO_LARGE" });
    const snapshot = JSON.parse(serialized) as Prisma.InputJsonValue;
    if (input.revision === null) {
      try {
        await ctx.prisma.trainingPlanningProject.create({ data: { id: input.id, trainingGroupId: group.id, snapshot } });
        return { revision: 0 };
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") throw new TRPCError({ code: "CONFLICT" });
        throw error;
      }
    }
    const updated = await ctx.prisma.trainingPlanningProject.updateMany({
      where: { id: input.id, trainingGroupId: group.id, revision: input.revision },
      data: { snapshot, revision: { increment: 1 } },
    });
    if (!updated.count) throw new TRPCError({ code: "CONFLICT", message: "Die Planung wurde zwischenzeitlich geändert oder entfernt." });
    return { revision: input.revision + 1 };
  }),
  remove: organizationProcedure.input(groupInput.extend({ id: z.string().uuid(), revision: z.number().int().min(0) })).mutation(async ({ ctx, input }) => {
    if (input.organizationId !== ctx.organizationId) throw new TRPCError({ code: "NOT_FOUND" });
    const group = await ctx.prisma.trainingGroup.findFirst({ where: { id: input.trainingGroupId, organizationId: ctx.organizationId }, select: { id: true } });
    if (!group) throw new TRPCError({ code: "NOT_FOUND" });
    const deleted = await ctx.prisma.trainingPlanningProject.deleteMany({ where: { id: input.id, trainingGroupId: group.id, revision: input.revision } });
    if (!deleted.count) throw new TRPCError({ code: "CONFLICT", message: "Die Planung wurde zwischenzeitlich geändert oder entfernt." });
    return true;
  }),
});
