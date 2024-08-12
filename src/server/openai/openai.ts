import { openai } from "@ai-sdk/openai";
import { CoreMessage, generateObject, generateText } from "ai";
import { ZodType, ZodTypeDef } from "zod";

// Define the models
export type OpenAIModel = "gpt-4o-mini";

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
}: {
  messages: CoreMessage[];
  model?: OpenAIModel;
  schema: ZodType<T, ZodTypeDef, any>;
}) => {
  const res = await generateObject({
    model: openai(model),
    messages,
    schema,
  });

  return res;
};
