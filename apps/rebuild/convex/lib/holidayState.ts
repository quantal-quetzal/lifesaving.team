import { v } from "convex/values";
import { keys } from "../../src/features/training/catalog";
import { holidayStates } from "../../src/features/training/holidayStates";
export const holidayState = v.union(
  ...keys(holidayStates).map((k) => v.literal(k)),
);
