import { v } from "convex/values";
import {
  keys,
  objectives,
  contents,
  methods,
  venueTypes,
} from "../../src/features/training/catalog";
function ids<T extends Record<string, string>>(catalog: T) {
  return v.union(...keys(catalog).map((id) => v.literal(id)));
}
const tags = {
  objectives: v.optional(v.array(ids(objectives))),
  contents: v.optional(v.array(ids(contents))),
  methods: v.optional(v.array(ids(methods))),
};
export const preferences = v.object({
  ...tags,
  materials: v.optional(v.array(v.string())),
  avoidContents: v.optional(v.array(ids(contents))),
  avoidMethods: v.optional(v.array(ids(methods))),
  minimalChanges: v.optional(v.boolean()),
  simpleSetup: v.optional(v.boolean()),
});
export const slotPreference = v.object({
  slotId: v.string(),
  values: preferences,
});
const poolLength = v.optional(v.union(v.literal(25), v.literal(50)));
const lanes = v.optional(v.number());
const stock = { id: v.string(), quantity: v.optional(v.number()) };
const inventory = v.optional(
  v.union(v.literal("unknown"), v.array(v.object(stock))),
);
export const venueFields = {
  name: v.string(),
  kind: ids(venueTypes),
  poolMeters: poolLength,
  lanes,
  inventory,
};

export const timing = {
  trainerId: v.optional(v.id("trainers")),
  time: v.string(),
  minutes: v.number(),
  activity: v.union(
    v.literal("Wasser"),
    v.literal("Kraft"),
    v.literal("Athletik"),
    v.literal("Sonstiges"),
  ),
  location: v.string(),
  poolMeters: poolLength,
  poolUnknown: v.optional(v.boolean()),
  lanes,
  venueId: v.optional(v.id("trainingVenues")),
  materials: v.optional(
    v.union(
      v.literal("unknown"),
      v.array(v.object({ ...stock, brought: v.optional(v.boolean()) })),
    ),
  ),
  targets: v.optional(v.object(tags)),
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
