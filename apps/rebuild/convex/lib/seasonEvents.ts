import { v } from "convex/values";
import { slot } from "./schedule";
import { keys } from "../../src/features/training/catalog";
import {
  periods,
  availabilityLabels,
  loadLabels,
} from "../../src/features/training/seasonEvents";
export const extraEvents = v.optional(
  v.array(
    v.object({
      kind: v.union(
        v.literal("B"),
        v.literal("C"),
        v.literal("D"),
        ...keys(periods).map((k) => v.literal(k)),
      ),
      title: v.string(),
      date: v.string(),
      endDate: v.optional(v.string()),
      availability: v.optional(
        v.union(...keys(availabilityLabels).map((k) => v.literal(k))),
      ),
      load: v.optional(v.union(...keys(loadLabels).map((k) => v.literal(k)))),
      week: v.optional(v.array(slot)),
    }),
  ),
);
