import { v } from "convex/values";
export const seasonOptions = {
  trainingStage: v.optional(
    v.union(
      v.literal("GLT"),
      v.literal("ABT"),
      v.literal("AST"),
      v.literal("HLT"),
    ),
  ),
  distanceProfile: v.optional(
    v.union(
      v.literal("SPRINT"),
      v.literal("MIDDLE"),
      v.literal("LONG"),
      v.literal("ALLROUND"),
    ),
  ),
};
