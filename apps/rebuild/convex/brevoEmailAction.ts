"use node";

import { renderMail } from "./mailTemplate";
import nodemailer from "nodemailer";
import { v } from "convex/values";
import { env, internalAction } from "./_generated/server";

export const deliver = internalAction({
  args: {
    from: v.string(),
    to: v.array(v.string()),
    subject: v.string(),
    text: v.string(),
    attachments: v.optional(
      v.array(
        v.object({
          storageId: v.id("_storage"),
          filename: v.string(),
        }),
      ),
    ),
  },
  handler: async (ctx, message) => {
    const host = env.EMAIL_SERVER_HOST;
    const port = Number(env.EMAIL_SERVER_PORT);
    const user = env.EMAIL_SERVER_USER;
    const password = env.EMAIL_SERVER_PASSWORD;
    if (!host || !port || !user || !password) {
      throw new Error("Brevo SMTP is not configured for this deployment.");
    }
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass: password },
    });
    const attachments = await Promise.all(
      (message.attachments ?? []).map(async ({ storageId, filename }) => {
        const file = await ctx.storage.get(storageId);
        if (!file) throw new Error("Signed document file not found.");
        return {
          filename,
          content: Buffer.from(await file.arrayBuffer()),
          contentType: "application/pdf",
        };
      }),
    );
    await transporter.sendMail({
      from: message.from,
      to: message.to,
      ...renderMail(message.subject, message.text),
      attachments,
    });
  },
});
