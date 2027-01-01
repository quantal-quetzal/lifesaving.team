import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { normalizeUrl, shortCodeLength } from "./lib/qrUrl";

export const create = mutation({
  args: { url: v.string() },
  handler: async (ctx, args) => {
    const url = normalizeUrl(args.url);
    if (!url) throw new Error("Ungültige Adresse");
    const existing = await ctx.db
      .query("shortLinks")
      .withIndex("by_url", (q) => q.eq("url", url))
      .first();
    if (existing) return existing.code;
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = crypto
        .randomUUID()
        .replaceAll("-", "")
        .slice(0, shortCodeLength);
      if (
        !(await ctx.db
          .query("shortLinks")
          .withIndex("by_code", (q) => q.eq("code", code))
          .first())
      ) {
        await ctx.db.insert("shortLinks", { code, url });
        return code;
      }
    }
    throw new Error("Keine freie ID");
  },
});
export const resolve = query({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    if (code.length !== shortCodeLength || !/^[a-f0-9]+$/.test(code))
      return null;
    return (
      (
        await ctx.db
          .query("shortLinks")
          .withIndex("by_code", (q) => q.eq("code", code))
          .first()
      )?.url ?? null
    );
  },
});
