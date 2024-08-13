import { env } from "@/env.mjs";
import { createOpenAI } from "@ai-sdk/openai";
import { CoreMessage, generateObject, generateText } from "ai";
import { ZodType, ZodTypeDef } from "zod";

const openai = createOpenAI({
  apiKey: env.OPENAI_API_KEY,
  project: "proj_BLTHlqPxoWVzUtJoPb3TnKKN",
  compatibility: "strict",
});

// Define the models
export type OpenAIModel =
  | "gpt-4o"
  | "gpt-4o-mini"
  | "gpt-4-turbo"
  | "gpt-4"
  | "gpt-3.5-turbo";

// Function to interact with OpenAI using Vercel AI SDK
export const openAiFetch = async ({
  messages,
  model = "gpt-4o-mini",
}: {
  messages: CoreMessage[];
  model?: OpenAIModel;
}) => {
  const res = await generateText({
    model: openai(model),
    messages,
  });

  return res;
};

export const openAiStructured = async <T>({
  messages,
  model = "gpt-4o-mini",
  schema,
  schemaName,
  schemaDescription,
}: {
  messages: CoreMessage[];
  model?: OpenAIModel;
  schema: ZodType<T, ZodTypeDef, any>;
  schemaName: string;
  schemaDescription?: string;
}) => {
  const res = await generateObject({
    model: openai(model, {
      structuredOutputs: true,
    }),
    messages,
    schemaName,
    schemaDescription,
    schema,
  });

  return res;
};
