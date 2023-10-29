import { env } from "@/env.mjs";
import nodemailer from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";

const DEFAULT_SMTP_OPTIONS: SMTPTransport.Options = {
  host: env.EMAIL_SERVER_HOST,
  port: Number(env.EMAIL_SERVER_PORT),
  secure: false,
  auth: {
    user: env.EMAIL_SERVER_USER,
    pass: env.EMAIL_SERVER_PASSWORD,
  },
};

export const createTransport = (
  options: SMTPTransport.Options = DEFAULT_SMTP_OPTIONS
) => {
  const transporter = nodemailer.createTransport(options);

  return transporter;
};
