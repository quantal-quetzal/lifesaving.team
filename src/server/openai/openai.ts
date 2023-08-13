import { Configuration, OpenAIApi } from "openai";
import { z } from "zod";

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});
const openAIClient = new OpenAIApi(configuration);

export const openAIModels = [
  "gpt-4",
  "gpt-3.5-turbo",
  "gpt-3.5-turbo-0613",
] as const;
export const openAIModelEnum = z.enum(openAIModels);

export type OpenAIModel = z.infer<typeof openAIModelEnum>;

export const openAIRoles = ["user", "system", "assistant"] as const;
export const openAIRoleEnum = z.enum(openAIRoles);

export const messageSchema = z.object({
  role: openAIRoleEnum,
  content: z.string(),
});

export const usageSchema = z.object({
  prompt_tokens: z.number(),
  // Is omitted if OpenAI responds without any tokens
  completion_tokens: z.number().default(0),
  total_tokens: z.number(),
});

export const messagesSchema = messageSchema.array();

export type OpenAIMessage = z.infer<typeof messageSchema>;

export const openAiFetch = async ({
  messages,
  model = "gpt-3.5-turbo",
  signal,
  stop,
}: {
  messages: OpenAIMessage[];
  model?: OpenAIModel;
  signal?: AbortSignal;
  stop?: string;
}) => {
  const { data, status, statusText } = await openAIClient.createChatCompletion(
    {
      stop,
      model,
      messages: messages
        .filter((message) => openAIRoles.includes(message.role))
        .map((message) => ({
          role: message.role,
          content: message.content,
        })),
    },
    {
      signal,
    }
  );

  if (status !== 200) {
    console.log("AI error", statusText);
    throw new Error(statusText);
  }

  console.log("AI data", data);

  const message = messageSchema.parse(data.choices[0]?.message);

  const usage = usageSchema.parse(data.usage);

  return {
    message,
    usage,
  };
};
