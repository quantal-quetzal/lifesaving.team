import { prisma } from "@/server/db";
import { openAiStructured } from "@/server/openai/openai";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";

export const trainingGroupRouter = createTRPCRouter({
  allTrainingGroups: organizationProcedure.query(async ({ ctx }) => {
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
    .input(z.object({ id: z.string() }))
    .query(({ input }) => {
      return prisma.trainingGroup.findUnique({
        where: { id: input.id },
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
    .mutation(async ({ input }) => {
      return prisma.trainingGroup.update({
        where: { id: input.id },
        data: {
          name: input.name,
          description: input.description,
          athletes: {
            set: input.athleteIds?.map((id) => ({ id })),
          },
        },
      });
    }),
  groupNameRecommendations: organizationProcedure
    .input(z.object({ description: z.string() }))
    .mutation(async ({ input }) => {
      const systemPrompt = `Provide a list of suitable group names for a given group of lifesaving swimmers. Make the group name match their ambitions, but don't give them a bad connotation. Not so good group names should be a bit more playful and lighthearted. Use the language the user uses. Remember to adapt the language. You can mix in English parts if suitable. Provide exactly 3 group names, only the group names and nothing else.Today is ${new Date()
        .toISOString()
        .slice(0, 10)}.`;

      const recommendations = await openAiStructured({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: input.description },
        ],
        schema: z.object({ groupNames: z.array(z.string()) }),
        schemaName: "groupNameRecommendations",
        schemaDescription: "generate three matching group name suggestions",
      });

      return recommendations.object.groupNames;
    }),
});
