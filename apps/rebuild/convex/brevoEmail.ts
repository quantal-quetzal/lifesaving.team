import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";

/** Enqueue the SMTP action using the shape expected by Convex Auth's email component. */
export const sendEmail = internalMutation({
  args: {
    options: v.object({
      apiKey: v.string(),
      testMode: v.boolean(),
      initialBackoffMs: v.number(),
      retryAttempts: v.number(),
    }),
    from: v.string(),
    to: v.array(v.string()),
    subject: v.optional(v.string()),
    text: v.optional(v.string()),
  },
  handler: async (ctx, { from, to, subject, text }) => {
    await ctx.scheduler.runAfter(0, internal.brevoEmailAction.deliver, {
      from,
      to,
      subject: subject ?? "Anmeldelink",
      text: text ?? "",
    });
    return null;
  },
});

