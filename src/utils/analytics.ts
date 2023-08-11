import { z } from "zod";

export const ChartModels = ["DisciplineOverAge", "DisciplineOverTime"] as const;

export const chartConfigSchema = z
  .object({
    model: z.literal("DisciplineOverAge"),
    athleteIds: z.array(z.number()),
    disciplineId: z.number(),
  })
  .or(
    z.object({
      model: z.literal("DisciplineOverTime"),
      athleteIds: z.array(z.number()),
      disciplineId: z.number(),
    })
  );
