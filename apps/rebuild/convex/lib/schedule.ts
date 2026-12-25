import { v } from "convex/values";

export const timing = {
  time: v.string(),
  minutes: v.number(),
  activity: v.union(
    v.literal("Wasser"),
    v.literal("Kraft"),
    v.literal("Athletik"),
    v.literal("Sonstiges"),
  ),
  location: v.string(),
  poolMeters: v.optional(v.union(v.literal(25), v.literal(50))),
  occupancy: v.optional(
    v.union(v.literal("LOW"), v.literal("MEDIUM"), v.literal("HIGH")),
  ),
  equipment: v.optional(v.string()),
  preferredMeters: v.optional(v.number()),
  objective: v.optional(v.string()),
};
export const slot = v.object({
  ...timing,
  id: v.string(),
  weekday: v.number(),
});
