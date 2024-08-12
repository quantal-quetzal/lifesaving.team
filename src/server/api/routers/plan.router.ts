import { openAiFetch } from "@/server/openai/openai";
import { z } from "zod";
import { createTRPCRouter, organizationProcedure } from "../trpc";
import { autoSuggestionSystemPrompt } from "./autoSuggestionSystemPrompt";
// import { autoSuggestionSystemPrompt } from "./autoSuggestionSystemPrompt";

export const planRouter = createTRPCRouter({
  enhance: organizationProcedure
    .input(
      z.object({ start: z.string(), plan: z.string().nullable().optional() }),
    )
    .mutation(async ({ input }) => {
      return {
        planMarkdown: "",
        totalDistanceMeters: 0,
      };
    }),
  autoSuggestion: organizationProcedure
    .input(z.object({ texts: z.array(z.string()) }))
    .mutation(async ({ input }) => {
      // TODO: Disabled for now
      if (1 === 1) return "";

      const response = await openAiFetch({
        messages: [
          {
            role: "system",
            content: autoSuggestionSystemPrompt,
          },
          ...input.texts.map((text) => {
            const message: { role: "user"; content: string } = {
              role: "user",
              content: text,
            };
            return message;
          }),
        ],
      });

      return response.text;
    }),
});
