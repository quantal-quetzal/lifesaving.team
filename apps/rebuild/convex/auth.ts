import { components, internal } from "./_generated/api";
import { env } from "./_generated/server";
import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/server";
import { makeFunctionReference } from "convex/server";

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;
const siteUrl = (env.SITE_URL ?? "http://localhost:5173").replace(/\/+$/, "");
const brevoSendEmail = makeFunctionReference<"mutation">(
  "brevoEmail:sendEmail",
) as unknown as typeof components.resend.lib.sendEmail;

const emailMagicLink = setupEmailMagicLink(auth, {
    component: components.authEmail,
    emailSender: {
      kind: "resend",
      sendEmail: brevoSendEmail,
      apiKey: "brevo-smtp",
      from: `${env.SENDER_NAME ?? "Lifesaving Team App"} <${env.SENDER_EMAIL ?? "app@lifesaving.team"}>`,
    },
    url: `${siteUrl}/sign-in-with-link`,
  }).attachUserCallbacks({
    createUser: internal.users.createUserEmailMagicLink,
  });
export const sendEmailMagicLink: typeof emailMagicLink.sendEmailMagicLink =
  emailMagicLink.sendEmailMagicLink;
export const signInWithEmailMagicLink: typeof emailMagicLink.signInWithEmailMagicLink =
  emailMagicLink.signInWithEmailMagicLink;
