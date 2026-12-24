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
};
export const slot = v.object({
  ...timing,
  id: v.string(),
  weekday: v.number(),
});
