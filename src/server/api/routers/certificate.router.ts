import { prisma } from "@/server/db";
import { certificateTypeArray } from "@/utils/athletes";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const certificateRouter = createTRPCRouter({
  allForAthlete: organizationProcedure
    .input(z.object({ athleteId: z.string() }))
    .query(async ({ input, ctx }) => {
      const athlete = await prisma.athlete.findUniqueOrThrow({
        where: {
          id: input.athleteId,
          organization: { id: ctx.organizationId },
        },
        select: {
          certificates: {
            include: { examiner: true },
          },
        },
      });

      return athlete.certificates;
    }),
  create: organizationProcedure
    .input(
      z
        .object({
          athleteId: z.string(),
          date: z.date(),
          type: z.enum(certificateTypeArray),
          examinerId: z.string().nullish(),
          examLocation: z.string().nullish(),
        })
        .refine(
          (data) => {
            // These types require examinerId and examLocation
            if (data.type.startsWith("DRSA")) {
              return data.examinerId != null && !!data.examLocation?.trim();
            }
            // Other types don't require examinerId and examLocation
            return true;
          },
          {
            message: "Examiner and Location are required for DRSA.",
            path: ["examinerId", "examLocation"], // fields that this message will be associated with
          },
        ),
    )
    .mutation(async ({ input, ctx }) => {
      await prisma.athlete.findUniqueOrThrow({
        where: {
          id: input.athleteId,
          organization: { id: ctx.organizationId },
        },
        select: { id: true },
      });
      if (input.examinerId) {
        await prisma.certificateExaminer.findUniqueOrThrow({
          where: {
            id: input.examinerId,
            organization: { id: ctx.organizationId },
          },
          select: { id: true },
        });
      }

      await prisma.certificate.create({ data: { ...input } });
    }),
  delete: organizationProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await prisma.certificate.findUniqueOrThrow({
        where: {
          id: input.id,
          Athlete: { organizationId: ctx.organizationId },
        },
        select: { id: true },
      });

      await prisma.certificate.delete({ where: { id: input.id } });
    }),
  allExaminers: organizationProcedure.query(async ({ ctx }) => {
    return await prisma.certificateExaminer.findMany({
      where: { organizationId: ctx.organizationId },
    });
  }),
  createExaminer: organizationProcedure
    .input(
      z.object({
        name: z.string(),
        licenseNumber: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      return await prisma.certificateExaminer.create({
        data: {
          examinerName: input.name,
          examinerLicenseNumber: input.licenseNumber,
          organizationId: ctx.organizationId,
        },
        select: { id: true },
      });
    }),
});
