import { setupEmailPassword } from "@convex-dev/auth/methods/email-password/server";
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

const emailSender = {
  kind: "resend",
  sendEmail: brevoSendEmail,
  apiKey: "brevo-smtp",
  from: `${env.SENDER_NAME ?? "Lifesaving Team App"} <${env.SENDER_EMAIL ?? "app@lifesaving.team"}>`,
} as const;
function links(
  siteUrl: string,
  auth = setupConvexAuth({ component: components.auth }),
) {
  const emailMagicLink = setupEmailMagicLink(auth, {
    component: components.authEmail,
    emailSender,
    url: `${siteUrl}/sign-in-with-link`,
  }).attachUserCallbacks({
    createUser: internal.users.createUserEmailMagicLink,
  });
  // Only verified accounts can add a password. Registration stays with magic links.
  const passwords = setupEmailPassword(auth, {
    component: components.authEmail,
    passwordComponent: components.authPassword,
    emailSender,
    urls: {
      recovery: siteUrl + "/password",
      signUp: siteUrl,
      changeEmail: siteUrl,
    },
  }).attachUserCallbacks({
    createUser: internal.users.createUserEmailMagicLink,
  });
  return { emailMagicLink, passwords };
}

// The email code must return to the origin holding the browser secret.
// Only the test deployment opts into additional development origins.
const { emailMagicLink, passwords } = links(siteUrl, auth);
const lan = links(env.LAN_SITE_URL?.replace(/\/+$/, "") || siteUrl);
const local = links(env.LAN_SITE_URL ? "http://localhost:5173" : siteUrl);
export const sendLocalMagicLink: typeof emailMagicLink.sendEmailMagicLink =
  local.emailMagicLink.sendEmailMagicLink;
export const sendLanMagicLink: typeof emailMagicLink.sendEmailMagicLink =
  lan.emailMagicLink.sendEmailMagicLink;
export const startLocalRecovery: typeof passwords.startPasswordRecovery =
  local.passwords.startPasswordRecovery;
export const startLanRecovery: typeof passwords.startPasswordRecovery =
  lan.passwords.startPasswordRecovery;
export const sendEmailMagicLink: typeof emailMagicLink.sendEmailMagicLink =
  emailMagicLink.sendEmailMagicLink;
export const signInWithEmailMagicLink: typeof emailMagicLink.signInWithEmailMagicLink =
  emailMagicLink.signInWithEmailMagicLink;

export const signInWithEmailPassword: typeof passwords.signInWithEmailPassword =
  passwords.signInWithEmailPassword;
export const startPasswordRecovery: typeof passwords.startPasswordRecovery =
  passwords.startPasswordRecovery;
export const checkPasswordRecovery: typeof passwords.checkPasswordRecovery =
  passwords.checkPasswordRecovery;
export const completePasswordRecovery: typeof passwords.completePasswordRecovery =
  passwords.completePasswordRecovery;
