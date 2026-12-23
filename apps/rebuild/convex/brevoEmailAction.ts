"use node";

import nodemailer from "nodemailer";
import { v } from "convex/values";
import { env, internalAction } from "./_generated/server";

export const deliver = internalAction({
  args: {
    from: v.string(),
    to: v.array(v.string()),
    subject: v.string(),
    text: v.string(),
  },
  handler: async (_ctx, message) => {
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
    await transporter.sendMail({
      from: message.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
    });
  },
});
