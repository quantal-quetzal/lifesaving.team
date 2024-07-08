import { z } from "zod";

export const bigIntStringSchema = z
  .string()
  .nullish()
  .transform((s) => BigInt(s || "-1"));
