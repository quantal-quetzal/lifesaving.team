import { components, internal } from "./_generated/api";
import { env } from "./_generated/server";
import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupEmailMagicLink } from "@convex-dev/auth/methods/email-magic-link/server";

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;
const siteUrl = (env.SITE_URL ?? "http://localhost:5173").replace(/\/+$/, "");

export const { sendEmailMagicLink, signInWithEmailMagicLink } =
  setupEmailMagicLink(auth, {
    component: components.authEmail,
    emailSender: {
      kind: "resend",
      sendEmail: components.resend.lib.sendEmail,
      apiKey: env.RESEND_API_KEY ?? "not-configured",
      from: `${env.SENDER_NAME ?? "lifesaving.team"} <${env.SENDER_EMAIL ?? "no-reply@lifesaving.team"}>`,
    },
    url: `${siteUrl}/sign-in-with-link`,
  }).attachUserCallbacks({
    createUser: internal.users.createUserEmailMagicLink,
  });
